import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, formatPrice } from "../services/api";
import { Loading, ErrorState, EmptyState } from "../components/States";

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/listings/my");
      setListings(data.listings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  async function handleDelete(listing) {
    const confirmed = window.confirm(`Delete "${listing.title}"? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await apiRequest(`/listings/${listing._id}`, { method: "DELETE" });
      setListings((prev) => prev.filter((item) => item._id !== listing._id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <main className="container">
      <div className="page-heading">
        <h1>My Listings</h1>
        <Link to="/listings/new" className="btn btn-primary">+ List a Home</Link>
      </div>

      {loading ? (
        <Loading message="Loading your listings…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchListings} />
      ) : listings.length === 0 ? (
        <EmptyState
          title="You have not listed any home yet"
          message="Publish your first listing and interested people can contact you directly."
          action={<Link to="/listings/new" className="btn btn-primary">List a home</Link>}
        />
      ) : (
        <section className="list-rows">
          {listings.map((listing) => (
            <article key={listing._id} className="list-row">
              <img
                src={listing.imageUrls?.[0] || ""}
                alt={listing.title}
                className="list-row-image"
              />
              <div className="list-row-body">
                <h3>
                  <Link to={`/listings/${listing._id}`}>{listing.title}</Link>
                </h3>
                <p className="muted">
                  📍 {listing.city} · {listing.type === "rent" ? "For Rent" : "For Sale"} ·{" "}
                  {formatPrice(listing.price)}
                  {listing.type === "rent" ? " / month" : ""}
                </p>
                <p className="muted">
                  🛏 {listing.bedrooms} Beds · 🛁 {listing.bathrooms} Baths · 📐 {listing.area} sq.ft.
                </p>
              </div>
              <div className="list-row-actions">
                <Link to={`/listings/${listing._id}/edit`} className="btn btn-outline btn-small">
                  Edit
                </Link>
                <button
                  className="btn btn-danger btn-small"
                  onClick={() => handleDelete(listing)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
