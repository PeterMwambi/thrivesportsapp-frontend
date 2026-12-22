"use client";

import ReactPaginate from "react-paginate";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className={className}>
      <ReactPaginate
        forcePage={currentPage - 1}
        pageCount={totalPages}
        onPageChange={({ selected }) => onPageChange(selected + 1)}
        previousLabel={<ChevronLeft className="size-4" />}
        nextLabel={<ChevronRight className="size-4" />}
        breakLabel="..."
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        renderOnZeroPageCount={null}
        containerClassName="flex items-center justify-center gap-3"
        pageClassName="
          flex size-8 items-center justify-center
          rounded-full border border-border
          text-sm text-foreground
          transition-colors hover:bg-muted
        "
        pageLinkClassName="flex size-full items-center justify-center rounded-full"
        activeClassName="border-primary bg-primary text-primary-foreground hover:bg-primary"
        activeLinkClassName="text-primary-foreground"
        previousClassName="
          flex size-8 items-center justify-center
          rounded-full bg-muted text-muted-foreground
          transition-colors hover:bg-muted/80
        "
        previousLinkClassName="flex size-full items-center justify-center rounded-full"
        nextClassName="
          flex size-8 items-center justify-center
          rounded-full bg-muted text-muted-foreground
          transition-colors hover:bg-muted/80
        "
        nextLinkClassName="flex size-full items-center justify-center rounded-full"
        disabledClassName="cursor-not-allowed opacity-40"
        breakClassName="
          flex size-8 items-center justify-center
          text-sm text-muted-foreground
        "
        breakLinkClassName="flex size-full items-center justify-center"
      />
    </div>
  );
}
