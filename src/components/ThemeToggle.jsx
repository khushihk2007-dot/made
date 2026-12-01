import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

/**
 * ThemeToggle Component
 * Allows seamless switching between light and dark modes with persistent preference.
 */
export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full text-text-primary hover:bg-surface-chip transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta ${className}`}
    >
      <motion.div
        key={isDark ? 'dark' : 'light'}
        initial={{ rotate: -30, opacity: 0, scale: 0.8 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 30, opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center"
      >
        {isDark ? (
          <Sun className="w-5 h-5 text-brand-orange fill-brand-orange/20" strokeWidth={2.2} />
        ) : (
          <Moon className="w-5 h-5 text-text-primary fill-text-primary/10" strokeWidth={2.2} />
        )}
      </motion.div>
    </motion.button>
  )
}
