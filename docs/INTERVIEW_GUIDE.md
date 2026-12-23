# Home Connect — Interview Guide

Simple-English notes to explain this project confidently. Read this before the interview, then practice saying the 1-minute intro out loud 3–4 times.

---

## 1. One-minute project intro (say this)

> "Home Connect is a full-stack real-estate web app I built with the MERN stack — MongoDB, Express, React and Node.js.
>
> Users can browse homes for rent and sale, search and filter them by city, price, type and bedrooms, and open a detail page with an image slider. After registering, a user can list their own home, edit or delete it, save favorites with a heart button, and send an inquiry to a listing's owner. Owners can see all inquiries they received.
>
> On the backend I built a REST API with Express and Mongoose. Authentication uses JWT tokens, and passwords are hashed with bcrypt, so plain passwords are never stored. I also added ownership checks, so only the owner of a listing can edit or delete it.
>
> The frontend is React with Vite and plain CSS, and it is fully responsive. I built this project to understand the complete flow of a real web application, from the UI to the database."

---

## 2. How the app flows (request lifecycle)

Think of it like ordering food: **React (customer) → Express (waiter) → MongoDB (kitchen)**.

Example — searching homes in Pune:

1. On the Home page, the user types "Pune" in the city filter.
2. React waits 400 ms after typing stops (this is called **debouncing**, so we don't call the API on every keystroke).
3. React sends a request: `GET /api/listings?city=Pune`.
4. Express receives it in `server/routes/listings.js` and builds a filter object `{ city: /Pune/i }`.
5. Mongoose asks MongoDB for matching listings.
6. Express sends the listings back as **JSON**.
7. React saves them in state (`useState`) and re-renders the card grid.

Every feature follows this same pattern: **user action → API request → Express route → Mongoose → MongoDB → JSON response → React re-render.**

---

## 3. Auth flow (very important — interviewers always ask)

**Register:**
1. User submits name, email, password.
2. Server checks the email is not already registered.
3. Password is **hashed** with bcrypt (`bcrypt.hash(password, 10)`) — only the hash is stored in MongoDB.
4. Server creates a **JWT** (JSON Web Token) containing the user's id, signed with a secret key (`JWT_SECRET`), valid for 7 days.
5. Token + user details are returned. React stores the token in `localStorage`.

**Login:** Server finds the user by email, then `bcrypt.compare()` checks the typed password against the stored hash. If it matches, a new JWT is issued.

**Protected requests:** For actions like creating a listing, React sends the token in a header:

```
Authorization: Bearer <token>
```

The `protect` middleware (`server/middleware/auth.js`) verifies the token with `jwt.verify()`. If it is valid, it loads the user and attaches it as `req.user`, then the route runs. If the token is missing/invalid, the server replies `401 Unauthorized`.

**On page refresh:** React reads the token from `localStorage` and calls `GET /api/auth/me` to restore the logged-in user. This lives in `AuthContext`.

**Logout:** React simply deletes the token from `localStorage`. (JWTs are stateless — the server does not store sessions.)

---

## 4. The three models (database collections)

| Model | Important fields | Notes |
|---|---|---|
| **User** | `name`, `email` (unique), `password` (hashed), `favorites` (array of Listing ids) | Favorites are stored on the user as references. |
| **Listing** | `title`, `description`, `address`, `city`, `price`, `type` (`rent`/`sale`), `bedrooms`, `bathrooms`, `area`, `imageUrls` (array), `owner` (reference to User) | `owner` links each listing to the user who created it. |
| **Inquiry** | `listing`, `sender`, `owner` (all references), `name`, `email`, `phone`, `message` | Storing `owner` directly makes "inquiries received by me" a simple query. |

All models have `timestamps: true`, so MongoDB automatically keeps `createdAt` and `updatedAt`. Sorting by "newest" uses `createdAt`.

**References vs embedding:** A listing stores only the owner's id (a reference), not the whole user object. When we need the owner's name, Mongoose `populate()` joins it in — similar to a JOIN in SQL.

---

## 5. Key features — how each one works

- **Search & filters:** The frontend sends query parameters (`?search=&city=&type=&minPrice=&maxPrice=&bedrooms=&sort=`). The backend builds a MongoDB filter object step by step and runs one query. Filtering on the server is better than in the browser because it still works when there are thousands of listings.
- **Create/edit/delete listing:** Protected routes. For edit/delete, the server compares `listing.owner` with `req.user._id`. If they don't match → `403 Forbidden`. This is called an **ownership check**.
- **Favorites:** `POST /api/favorites/:listingId` is a *toggle* — if the listing id is already in `user.favorites`, it is removed; otherwise it is added. One endpoint handles both add and remove.
- **Inquiries:** Sending an inquiry creates an Inquiry document with the listing, sender and owner. The owner sees it under "Received", the sender under "Sent". You cannot send an inquiry on your own listing.
- **Images:** Listings store an array of image URLs. The detail page shows them in a slider with prev/next buttons and thumbnails. (File upload via Supabase Storage is a future improvement — say this honestly if asked.)
- **Protected pages:** In React, a `ProtectedRoute` component redirects to `/login` if there is no logged-in user. But real security is on the server — the UI check is only for user experience.

---

## 6. Likely interview questions — short answers

**Q: Why MongoDB instead of MySQL?**
Listings have flexible fields (image arrays, optional details), so a document database fits naturally. It also pairs well with JavaScript — data is JSON-like from frontend to database. For strict relations and transactions, SQL would be better.

**Q: What is JWT? Why not sessions?**
A JWT is a signed token the server gives after login. The client sends it with every request, and the server verifies the signature instead of storing session data. This makes the API stateless and easier to scale. The token has an expiry (7 days here).

**Q: How are passwords stored?**
Never in plain text. I hash them with bcrypt, which also adds a random "salt", so two users with the same password get different hashes. At login, bcrypt compares the input with the hash.

**Q: What is middleware?**
A function that runs before the route handler. My `protect` middleware checks the JWT and either allows the request through (`next()`) or rejects it with 401. CORS and `express.json()` are also middleware.

**Q: What is CORS and why did you need it?**
Browsers block requests between different origins (ports count as different). My React app runs on port 5173 and the API on 5000, so I enabled CORS on Express to allow the frontend's origin.

**Q: How do you stop a user editing someone else's listing?**
The edit/delete routes are protected by JWT, and then I compare the listing's `owner` id with the logged-in user's id. If they differ, the API returns 403. Hiding buttons in the UI alone is not security.

**Q: How does search work?**
The frontend sends query params; the backend converts them into a MongoDB filter — regex for text search, `$gte`/`$lte` for price range, exact match for type. Then `.sort()` applies the chosen order.

**Q: What is the difference between `useState` and `useEffect`?**
`useState` stores data that changes (listings, form inputs) and re-renders the UI when it changes. `useEffect` runs side effects like API calls after render — for example, fetching listings when the page loads or filters change.

**Q: Why Context API?**
The logged-in user is needed in many components (navbar, cards, pages). Context shares it without passing props through every level ("prop drilling"). For a bigger app I might use Redux, but Context is enough here.

**Q: How do you handle errors?**
The API returns proper status codes (400 bad input, 401 unauthorized, 403 forbidden, 404 not found, 500 server error) with a JSON message. The frontend shows that message in an error state with a retry button, and every page has loading and empty states too.

**Q: How would you deploy this?**
Frontend build on Vercel/Netlify, Express API on Render or Railway, MongoDB on Atlas. Secrets go in environment variables on each platform, and `CLIENT_URL`/`VITE_API_URL` point to the deployed URLs.

**Q: What would you improve next?**
Image uploads with Supabase Storage, pagination, a map view, email notifications for inquiries, and refresh tokens for better session security.

---

## 7. Demo script (if they ask you to show the app)

1. Open the home page → point out search + filters → filter city = Pune, type = Rent.
2. Open a listing → show the image slider → try to contact the owner → it asks you to log in.
3. Login with the demo account (`demo@example.com` / `demo1234`).
4. Heart a listing → open Favorites.
5. Click **+ List a Home** → create a listing → it appears on the home page and in My Listings.
6. Edit it, then show the Inquiries page (received + sent).

---

## 8. Honest boundaries (say these if asked — honesty impresses)

- Images are URLs, not file uploads yet — Supabase Storage upload is planned.
- No email is actually sent for inquiries; they are stored in the database and shown in the app.
- No pagination yet — fine for demo data, needed at scale.
- Token is stored in `localStorage`; for production, httpOnly cookies with refresh tokens would be safer.
