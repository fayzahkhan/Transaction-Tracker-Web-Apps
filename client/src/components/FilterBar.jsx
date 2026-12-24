const CATEGORIES = [
  '',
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
  sortBy,
  onTypeChange,
  onCategoryChange,
  onSortChange,
  onReset,
}) {
  return (
    <div className="filter-bar" role="region" aria-label="Filter transactions">
      <div className="filter-group">
        <label htmlFor="filter-type">Type</label>
        <select
          id="filter-type"
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat || 'all'} value={cat}>
              {cat || 'All categories'}
            </option>
          ))}
        </select>
      </div>

      {onSortChange && (
        <div className="filter-group">
          <label htmlFor="sort-tx">Sort by</label>
          <select
            id="sort-tx"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Amount: high to low</option>
            <option value="amount-asc">Amount: low to high</option>
          </select>
        </div>
      )}

      <button type="button" className="btn-reset" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}

export default FilterBar;