// Controlled filter bar used on the Home page.
// `filters` holds the current values; `onChange` updates them in Home.
export default function SearchFilters({ filters, onChange, onReset }) {
  function update(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <section className="filters" aria-label="Search and filter listings">
      <input
        type="text"
        placeholder="Search by title, area or city…"
        value={filters.search}
        onChange={(e) => update("search", e.target.value)}
        className="filter-search"
      />
      <input
        type="text"
        placeholder="City (e.g. Pune)"
        value={filters.city}
        onChange={(e) => update("city", e.target.value)}
      />
      <select value={filters.type} onChange={(e) => update("type", e.target.value)}>
        <option value="">Rent + Sale</option>
        <option value="rent">For Rent</option>
        <option value="sale">For Sale</option>
      </select>
      <input
        type="number"
        min="0"
        placeholder="Min price"
        value={filters.minPrice}
        onChange={(e) => update("minPrice", e.target.value)}
      />
      <input
        type="number"
        min="0"
        placeholder="Max price"
        value={filters.maxPrice}
        onChange={(e) => update("maxPrice", e.target.value)}
      />
      <select value={filters.bedrooms} onChange={(e) => update("bedrooms", e.target.value)}>
        <option value="">Any bedrooms</option>
        <option value="1">1+ bedrooms</option>
        <option value="2">2+ bedrooms</option>
        <option value="3">3+ bedrooms</option>
        <option value="4">4+ bedrooms</option>
      </select>
      <select value={filters.sort} onChange={(e) => update("sort", e.target.value)}>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
      <button type="button" className="btn btn-outline" onClick={onReset}>
        Reset
      </button>
    </section>
  );
}
