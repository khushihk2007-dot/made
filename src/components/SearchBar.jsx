import { Search, SlidersHorizontal, X } from 'lucide-react'

/**
 * SearchBar Component
 * Mobile-first rounded search input matching the reference design.
 * Features real-time search, quick clear button, and filter controls.
 */
export default function SearchBar({
  value = '',
  onChange,
  onClear,
  onFilterClick,
  placeholder = 'Search projects...',
  disabled = false,
  className = '',
}) {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      {/* Search leading icon */}
      <div className="absolute left-4 flex items-center pointer-events-none text-text-secondary">
        <Search className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.2} />
      </div>

      {/* Input element */}
      <input
        type="search"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full h-12 sm:h-13 pl-11 sm:pl-12 pr-20 rounded-2xl bg-surface-search dark:bg-[#171822] text-text-primary placeholder:text-text-secondary text-sm sm:text-base font-medium border border-border-subtle dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-terracotta/40 transition-all shadow-sm"
      />

      {/* Trailing Controls: Clear (if value present) & Filter Button */}
      <div className="absolute right-2.5 flex items-center gap-1">
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="p-1.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-chip/60 dark:hover:bg-white/10 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
          >
            <X className="w-4 h-4" strokeWidth={2.2} />
          </button>
        )}

        <button
          type="button"
          onClick={onFilterClick}
          aria-label="Filter options"
          className="p-1.5 rounded-xl text-text-primary hover:bg-surface-chip/60 dark:hover:bg-white/10 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
        >
          <SlidersHorizontal className="w-4 h-4 sm:w-4.5 sm:h-4.5" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}
