// Pagination state and navigation.


import { useState } from "react";

export default function usePagination(total, pageSize = 5) {
  const [page, setPage] = useState(1);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const offset = (currentPage - 1) * pageSize;

  const next = () => setPage((p) => Math.min(p + 1, pageCount));
  const prev = () => setPage((p) => Math.max(p - 1, 1));
  const goTo = (number) =>
    setPage(Math.max(1, Math.min(number, pageCount)));

  return {
    page: currentPage,
    pageCount,
    next,
    prev,
    goTo,
    offset,
    pageSize,
    setPage,
  };
}
