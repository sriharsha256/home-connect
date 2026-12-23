import { Link, useNavigate } from "react-router-dom";
import { apiRequest, formatPrice } from "../services/api";
import { useAuth } from "../context/AuthContext";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80";

export default function ListingCard({ listing, onFavoriteChange }) {
  const { user, updateFavorites } = useAuth();
  const navigate = useNavigate();

  const isFavorite = Boolean(
    user?.favorites?.some((id) => id.toString() === listing._id.toString())
  );

  async function toggleFavorite(event) {
    event.preventDefault(); // don't navigate to the detail page
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const data = await apiRequest(`/favorites/${listing._id}`, { method: "POST" });
      updateFavorites(data.favorites);
      if (onFavoriteChange) onFavoriteChange(listing._id, data.isFavorite);
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <article className="card">
      <Link to={`/listings/${listing._id}`} className="card-image-wrap">
        <img
          src={listing.imageUrls?.[0] || FALLBACK_IMAGE}
          alt={listing.title}
          className="card-image"
          loading="lazy"
        />
        <span className={`badge badge-${listing.type}`}>
          {listing.type === "rent" ? "For Rent" : "For Sale"}
        </span>
      </Link>

      <button
        className={`favorite-btn ${isFavorite ? "active" : ""}`}
        onClick={toggleFavorite}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        {isFavorite ? "♥" : "♡"}
      </button>

      <div className="card-body">
        <p className="card-price">
          {formatPrice(listing.price)}
          {listing.type === "rent" && <span className="per-month"> / month</span>}
        </p>
        <Link to={`/listings/${listing._id}`}>
          <h3 className="card-title">{listing.title}</h3>
        </Link>
        <p className="card-location">📍 {listing.address}, {listing.city}</p>
        <p className="card-meta">
          🛏 {listing.bedrooms} Beds &nbsp;·&nbsp; 🛁 {listing.bathrooms} Baths
          &nbsp;·&nbsp; 📐 {listing.area} sq.ft.
        </p>
      </div>
    </article>
  );
}
