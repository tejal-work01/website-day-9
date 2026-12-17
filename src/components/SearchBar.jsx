function SearchBar({ search, onSearch }) {
  return (
    <input
      type="text"
      placeholder="Search by symbol or name..."
      value={search}
      onChange={(e) => onSearch(e.target.value)}
    />
  );
}

export default SearchBar;