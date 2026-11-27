import type { FC } from "react";
import { Pagination as BootstrapPagination } from "react-bootstrap";

interface PartitionPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

// Страницы каталога. При 100000 конструкциях и размере 10 кнопок больше,
// чем помещается на экран, поэтому рядом с текущей показываются соседние,
// а первая и последняя доступны отдельными кнопками.
export const PartitionPagination: FC<PartitionPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) {
    return null;
  }

  const windowStart = Math.max(1, currentPage - 2);
  const windowEnd = Math.min(totalPages, currentPage + 2);
  const pages: number[] = [];
  for (let number = windowStart; number <= windowEnd; number += 1) {
    pages.push(number);
  }

  return (
    <BootstrapPagination className="partitionPagination">
      <BootstrapPagination.First onClick={() => onPageChange(1)} disabled={currentPage === 1} />
      <BootstrapPagination.Prev onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} />
      {windowStart > 1 && <BootstrapPagination.Ellipsis disabled />}
      {pages.map((number) => (
        <BootstrapPagination.Item
          key={number}
          active={number === currentPage}
          onClick={() => onPageChange(number)}
        >
          {number}
        </BootstrapPagination.Item>
      ))}
      {windowEnd < totalPages && <BootstrapPagination.Ellipsis disabled />}
      <BootstrapPagination.Next onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} />
      <BootstrapPagination.Last onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} />
    </BootstrapPagination>
  );
};
