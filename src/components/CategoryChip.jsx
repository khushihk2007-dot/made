import { motion } from 'framer-motion'

/**
 * CategoryChip Component
 * Rounded pill chip for filtering categories with distinct light/dark active states.
 */
export default function CategoryChip({
  label,
  active = false,
  onClick,
  count,
  className = '',
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta ${
        active
          ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717] shadow-sm'
          : 'bg-surface-chip text-text-secondary hover:text-text-primary hover:bg-stone-200/60 dark:hover:bg-stone-800/80 border border-border-subtle'
      } ${className}`}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full ${
            active
              ? 'bg-white/20 dark:bg-black/20 text-current'
              : 'bg-stone-300/40 dark:bg-stone-700/40 text-text-secondary'
          }`}
        >
          {count}
        </span>
      )}
    </motion.button>
  )
}
