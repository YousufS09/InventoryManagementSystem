import type { ReactNode } from "react";
import styles from "./DataTable.module.css";

interface Column<T> {
  key: string;
  label: string;
  render?: (value: unknown, item: T) => ReactNode;
  sortable?: boolean;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: string) => void;
  sortKey?: string;
  sortOrder?: "asc" | "desc";
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  onSort,
  sortKey,
  sortOrder,
  loading,
  emptyMessage = "No data available",
}: Props<T>) {
  if (loading) {
    return <div className={styles.empty}>{emptyMessage}</div>;
  }

  if (!data.length) {
    return <div className={styles.empty}>{emptyMessage}</div>;
  }

  return (
    <div className={styles.tableWrapper} role="region" aria-label="Data table">
      <table className={styles.table} role="table">
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((col) => (
              <th
                key={col.key}
                role="columnheader"
                aria-sort={
                  sortKey === col.key
                    ? sortOrder === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
                onClick={() => col.sortable && onSort?.(col.key)}
                className={col.sortable ? styles.sortable : ""}
              >
                {col.label}
                {col.sortable && sortKey === col.key && (
                  <span className={styles.sortIcon}>
                    {sortOrder === "asc" ? " ↑" : " ↓"}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {data.map((row, idx) => (
            <tr key={idx} role="row">
              {columns.map((col) => (
                <td key={col.key} role="cell">
                  {col.render
                    ? col.render((row as Record<string, unknown>)[col.key], row)
                    : (row as Record<string, unknown>)[col.key] as ReactNode}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
