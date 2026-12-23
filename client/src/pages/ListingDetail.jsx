import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, formatPrice } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Loading, ErrorState } from "../components/States";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80";

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateFavorites } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    apiRequest(`/listings/${id}`)
      .then((data) => setListing(data.listing))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // Pre-fill the contact form with the logged-in user's details.
  useEffect(() => {
    if (user) setForm((prev) => ({ ...prev, name: user.name, email: user.email }));
  }, [user]);

  if (loading) return <Loading message="Loading listing…" />;
  if (error) {
    return (
      <div className="container">
        <ErrorState message={error} />
        <p className="center">
          <Link to="/" className="btn btn-primary">Back to all homes</Link>
        </p>
      </div>
    );
  }
  if (!listing) return null;

  const images = listing.imageUrls?.length ? listing.imageUrls : [FALLBACK_IMAGE];
  const isOwner = user && listing.owner?._id === user._id;
  const isFavorite = Boolean(
    user?.favorites?.some((favId) => favId.toString() === listing._id.toString())
  );

  async function toggleFavorite() {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const data = await apiRequest(`/favorites/${listing._id}`, { method: "POST" });
      updateFavorites(data.favorites);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleInquiry(event) {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSending(true);
    try {
      await apiRequest(`/inquiries/${listing._id}`, { method: "POST", body: form });
      setFormSuccess("Your inquiry was sent to the owner. They can reply to your email.");
      setForm((prev) => ({ ...prev, phone: "", message: "" }));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="container detail">
      <Link to="/" className="back-link">← Back to listings</Link>

      <div className="slider">
        <img src={images[activeImage]} alt={listing.title} className="slider-image" />
        {images.length > 1 && (
          <>
            <button
              className="slider-btn prev"
              aria-label="Previous image"
              onClick={() => setActiveImage((i) => (i - 1 + images.length) % images.length)}
            >
              ‹
            </button>
            <button
              className="slider-btn next"
              aria-label="Next image"
              onClick={() => setActiveImage((i) => (i + 1) % images.length)}
            >
              ›
            </button>
            <div className="slider-thumbs">
              {images.map((src, index) => (
                <button
                  key={src + index}
                  className={index === activeImage ? "thumb active" : "thumb"}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="detail-layout">
        <section className="detail-main">
          <div className="detail-heading">
            <div>
              <span className={`badge badge-${listing.type}`}>
                {listing.type === "rent" ? "For Rent" : "For Sale"}
              </span>
              <h1>{listing.title}</h1>
              <p className="card-location">📍 {listing.address}, {listing.city}</p>
            </div>
            <div className="detail-price-box">
              <p className="card-price">
                {formatPrice(listing.price)}
                {listing.type === "rent" && <span className="per-month"> / month</span>}
              </p>
              <button className="btn btn-outline" onClick={toggleFavorite}>
                {isFavorite ? "♥ Saved" : "♡ Save to favorites"}
              </button>
            </div>
          </div>

          <ul className="detail-facts">
            <li>🛏 <strong>{listing.bedrooms}</strong> Bedrooms</li>
            <li>🛁 <strong>{listing.bathrooms}</strong> Bathrooms</li>
            <li>📐 <strong>{listing.area}</strong> sq.ft.</li>
            <li>👤 Listed by <strong>{listing.owner?.name || "Owner"}</strong></li>
          </ul>

          <h2>About this home</h2>
          <p className="detail-description">{listing.description}</p>
        </section>

        <aside className="contact-card">
          <h2>Contact the owner</h2>
          {isOwner ? (
            <>
              <p>This is your listing. Inquiries from interested people will appear in your Inquiries page.</p>
              <Link to="/inquiries" className="btn btn-primary btn-block">View inquiries</Link>
              <Link to={`/listings/${listing._id}/edit`} className="btn btn-outline btn-block">
                Edit this listing
              </Link>
            </>
          ) : !user ? (
            <>
              <p>Log in to send an inquiry to {listing.owner?.name || "the owner"}.</p>
              <Link to="/login" className="btn btn-primary btn-block">Login to contact</Link>
            </>
          ) : (
            <form onSubmit={handleInquiry} className="form">
              {formError && <p className="alert alert-error">{formError}</p>}
              {formSuccess && <p className="alert alert-success">{formSuccess}</p>}
              <label>
                Your name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Your email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label>
                Phone (optional)
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 …"
                />
              </label>
              <label>
                Message
                <textarea
                  required
                  rows="4"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Hi, I am interested in this home. Is it still available?"
                />
              </label>
              <button className="btn btn-primary btn-block" disabled={sending}>
                {sending ? "Sending…" : "Send inquiry"}
              </button>
            </form>
          )}
        </aside>
      </div>
    </main>
  );
}
