function FilterButtons({ filter, onFilterChange }) {
  const filters = ["All", "Gainers", "Losers"];

  return (
    <div className="filter-buttons">
      {filters.map((item) => (
        <button
          key={item}
          onClick={() => onFilterChange(item)}
          className={filter === item ? "active" : ""}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default FilterButtons;