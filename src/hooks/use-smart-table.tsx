import { useState, useMemo } from "react";

type SortDirection = "asc" | "desc" | null;

interface UseSmartTableProps<T> {
  data: T[];
  searchableFields: (keyof T)[];
}

interface UseSmartTableReturn<T> {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sortColumn: string | null;
  sortDirection: SortDirection;
  handleSort: (column: string) => void;
  filteredAndSortedData: T[];
  isFiltered: boolean;
}

export function useSmartTable<T extends Record<string, any>>({
  data,
  searchableFields,
}: UseSmartTableProps<T>): UseSmartTableReturn<T> {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Filter by search term
    if (searchTerm) {
      result = result.filter((item) =>
        searchableFields.some((field) => {
          const value = item[field];
          if (value == null) return false;
          return String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Sort data
    if (sortColumn && sortDirection) {
      result.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (aValue == null) return 1;
        if (bValue == null) return -1;

        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();

        if (sortDirection === "asc") {
          return aStr.localeCompare(bStr);
        } else {
          return bStr.localeCompare(aStr);
        }
      });
    }

    return result;
  }, [data, searchTerm, sortColumn, sortDirection, searchableFields]);

  return {
    searchTerm,
    setSearchTerm,
    sortColumn,
    sortDirection,
    handleSort,
    filteredAndSortedData,
    isFiltered: searchTerm.length > 0,
  };
}
