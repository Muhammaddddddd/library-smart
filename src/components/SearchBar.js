// Controlled component: the parent (Books page) owns the filter values.
export default function SearchBar({ query, category, availableOnly, categories, onChange }) {
  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    onChange(name, type === "checkbox" ? checked : value);
  }

  return (
    <div className="card search-bar">
      <div className="search-field">
        <label htmlFor="query">Search</label>
        <input
          id="query"
          name="query"
          value={query}
          onChange={handleChange}
          placeholder="Title or author"
        />
      </div>

      <div className="search-field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={category} onChange={handleChange}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <label className="check">
        <input
          type="checkbox"
          name="availableOnly"
          checked={availableOnly}
          onChange={handleChange}
        />
        Available copies only
      </label>
    </div>
  );
}