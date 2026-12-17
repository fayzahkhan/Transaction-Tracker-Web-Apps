
const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Entertainment',
  'Salary',
  'Freelance',
  'Other',
];

function FilterBar({
  typeFilter,
  categoryFilter,
  onTypeChange,
  onCategoryChange,
  onReset,
}) {
  return (
    <div
      className="filter-bar"
      role="region"
      aria-label="Filter transactions"
    >
      <div className="filter-group">
        <label htmlFor="filter-type">Type</label>
        <select
          id="filter-type"
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All Categories</option>

          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {(typeFilter || categoryFilter) && (
        <button
          type="button"
          className="btn-reset"
          onClick={onReset}
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}

export default FilterBar;
