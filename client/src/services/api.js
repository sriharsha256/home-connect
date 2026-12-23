// Small fetch wrapper so every page talks to the API the same way.
// The JWT (if logged in) is attached as:  Authorization: Bearer <token>

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("homeConnectToken");

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  return data;
}

// ₹28,000  /  ₹1,45,00,000  (Indian number formatting)
export function formatPrice(price) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}
