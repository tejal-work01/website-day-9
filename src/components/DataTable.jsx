// Reusable table with sortable headers.


export default function DataTable({
  columns = [],
  rows = [],
  rowKey = "id",
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            {(columns || []).map((column) => (
              <th
                key={column.key}
                onClick={
                  column.sortable && onSort
                    ? () => onSort(column.key)
                    : undefined
                }
                style={{
                  textAlign: column.align || "left",
                  cursor: column.sortable ? "pointer" : "default",
                }}
              >
                {column.header}
                {sortKey === column.key
                  ? sortDir === "asc"
                    ? " ▲"
                    : " ▼"
                  : ""}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {(columns || []).map((column) => (
                <td
                  key={column.key}
                  style={{ textAlign: column.align || "left" }}
                >
                  {column.render
                    ? column.render(row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
