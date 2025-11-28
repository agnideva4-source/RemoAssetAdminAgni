import { useMemo, useState, useEffect, useRef } from "react";

/**
 * Custom pagination hook for logs
 * All pages: Shows 10 items per page
 */
export function useCustomPagination<T>(items: T[], searchTerm?: string) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const prevSearchTermRef = useRef(searchTerm);

  // Reset to page 1 when search term changes
  useEffect(() => {
    if (prevSearchTermRef.current !== searchTerm) {
      setCurrentPage(1);
      prevSearchTermRef.current = searchTerm;
    }
  });

  // Calculate pagination
  const pagination = useMemo(() => {
    if (items.length === 0) {
      return {
        paginatedItems: [],
        totalPages: 0,
        currentPage: 1,
        startIndex: 0,
        endIndex: 0,
        hasMore: false,
      };
    }

    // Calculate total pages
    const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
    
    // Calculate start and end index for current page
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;

    const paginatedItems = items.slice(startIndex, endIndex);
    const hasMore = endIndex < items.length;

    return {
      paginatedItems,
      totalPages,
      currentPage,
      startIndex,
      endIndex,
      hasMore,
    };
  }, [items, currentPage]);

  return {
    ...pagination,
    setCurrentPage,
  };
}

