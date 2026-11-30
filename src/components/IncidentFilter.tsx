import { useCallback, useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import type { IncidentRecord } from '../types/journal';
import { filterIncidents, sortIncidents } from '../utils/incidentFilterUtils';

interface FilterSettings {
  searchText: string;
  sortBy: 'date' | 'relevance';
}

interface IncidentFilterProps {
  incidents: IncidentRecord[];
  onFilter: (filtered: IncidentRecord[], settings: FilterSettings) => void;
}

export default function IncidentFilter({ incidents, onFilter }: IncidentFilterProps) {
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'relevance'>('date');

  // Debounce filter to avoid excessive re-renders
  const debouncedFilter = useCallback(
    (text: string, sort: 'date' | 'relevance') => {
      const filtered = filterIncidents(text, incidents);
      const sorted = sortIncidents(filtered, sort);
      onFilter(sorted, { searchText: text, sortBy: sort });
    },
    [incidents, onFilter]
  );

  // Call onFilter on mount and when incidents change
  useEffect(() => {
    const filtered = filterIncidents('', incidents);
    const sorted = sortIncidents(filtered, 'date');
    onFilter(sorted, { searchText: '', sortBy: 'date' });
  }, [incidents, onFilter]);

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    debouncedFilter(text, sortBy);
  };

  const handleSortChange = (sort: 'date' | 'relevance') => {
    setSortBy(sort);
    debouncedFilter(searchText, sort);
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSortBy('date');
    onFilter(sortIncidents(incidents, 'date'), { searchText: '', sortBy: 'date' });
  };

  const hasActiveFilters = searchText.length > 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Search size={20} className="text-blue-600" />
          Filter & Search Incidents
        </h3>
      </div>

      {/* Search Input */}
      <div className="mb-4">
        <label htmlFor="search-input" className="block text-sm font-medium text-gray-700 mb-2">
          Search by observation, interpretation, or impact
        </label>
        <div className="relative">
          <input
            id="search-input"
            type="text"
            placeholder="Enter search terms..."
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
          {searchText && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Searches across observation, interpretation, and impact fields
        </p>
      </div>

      {/* Sort Options */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="sort"
              value="date"
              checked={sortBy === 'date'}
              onChange={(e) => handleSortChange(e.target.value as 'date' | 'relevance')}
              className="w-4 h-4"
            />
            <span className="text-sm text-gray-700">Date (newest first)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="sort"
              value="relevance"
              checked={sortBy === 'relevance'}
              onChange={(e) => handleSortChange(e.target.value as 'date' | 'relevance')}
              className="w-4 h-4"
            />
            <span className="text-sm text-gray-700">Relevance</span>
          </label>
        </div>
      </div>

      {/* Stats and Clear Button */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {incidents.length} total incident{incidents.length !== 1 ? 's' : ''}
        </p>
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
