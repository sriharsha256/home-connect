import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import ListingCard from "../components/ListingCard";
import SearchFilters from "../components/SearchFilters";
import { Loading, ErrorState, EmptyState } from "../components/States";

const DEFAULT_FILTERS = {
  search: "",
  city: "",
  type: "",
  minPrice: "",
  maxPrice: "",
  bedrooms: "",
  sort: "newest",
};

export default function Home() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") params.set(key, value);
      });
      const data = await apiRequest(`/listings?${params.toString()}`);
      setListings(data.listings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce: wait 400ms after the user stops typing before searching.
  useEffect(() => {
    const timer = setTimeout(fetchListings, 400);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  return (
    <main>
      <section className="hero">
        <h1>Find a home that feels like yours</h1>
        <p>
          Browse homes for rent and sale, save your favorites, and message
          owners directly — all in one place.
        </p>
      </section>

      <div className="container">
        <SearchFilters
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        {loading ? (
          <Loading message="Loading listings…" />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchListings} />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No homes match your search"
            message="Try a different city, widen the price range, or reset the filters."
            action={
              <button className="btn btn-primary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Reset filters
              </button>
            }
          />
        ) : (
          <>
            <p className="results-count">
              {listings.length} {listings.length === 1 ? "home" : "homes"} found
            </p>
            <section className="grid">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
