import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import ListingCard from "../components/ListingCard";
import { Loading, ErrorState, EmptyState } from "../components/States";

export default function Favorites() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/favorites");
      setListings(data.listings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  // When a heart is un-toggled on this page, remove the card immediately.
  function handleFavoriteChange(listingId, isFavorite) {
    if (!isFavorite) {
      setListings((prev) => prev.filter((item) => item._id !== listingId));
    }
  }

  return (
    <main className="container">
      <div className="page-heading">
        <h1>My Favorites</h1>
      </div>

      {loading ? (
        <Loading message="Loading favorites…" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchFavorites} />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          message="Tap the heart on any home and it will be saved here for quick access."
          action={<Link to="/" className="btn btn-primary">Browse homes</Link>}
        />
      ) : (
        <section className="grid">
          {listings.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              onFavoriteChange={handleFavoriteChange}
            />
          ))}
        </section>
      )}
    </main>
  );
}
