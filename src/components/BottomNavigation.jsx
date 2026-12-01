import { motion } from 'framer-motion'
import { Home, Plus, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'

/**
 * BottomNavigation Component
 * Symmetrical 3-item bottom navigation bar:
 * - Home (Left)
 * - Central (+) Explore button (Center)
 * - About (Right)
 */
export default function BottomNavigation({ className = '' }) {
  return (
    <nav
      aria-label="Main Navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 safe-pb pointer-events-none ${className}`}
    >
      <div className="max-w-md mx-auto px-4 pb-2 sm:pb-3 pointer-events-none">
        <div className="relative pointer-events-auto flex items-center justify-between px-8 py-2.5 rounded-full bg-surface-main/90 dark:bg-surface-card/90 backdrop-blur-md border border-border-subtle shadow-floating-nav transition-colors">
          {/* Home Link (Left) */}
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-w-[56px] py-1 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta rounded-xl ${
                isActive
                  ? 'text-[#171717] dark:text-[#F8F5F1]'
                  : 'text-[#171717]/75 dark:text-[#F8F5F1]/75 hover:text-[#171717] dark:hover:text-[#F8F5F1]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Home
                  className="w-5 h-5 sm:w-5.5 sm:h-5.5 transition-transform"
                  strokeWidth={isActive ? 2.6 : 2.2}
                />
                <span className="text-[11px] sm:text-xs mt-0.5 tracking-tight font-bold text-[#171717] dark:text-[#F8F5F1]">
                  Home
                </span>
              </>
            )}
          </NavLink>

          {/* Central Plus Button (Explore Experience) */}
          <NavLink
            to="/explore"
            aria-label="Explore Projects"
            title="Explore Projects"
            className="relative -top-2 inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta rounded-full pointer-events-auto"
          >
            {({ isActive }) => (
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className={`w-14 h-14 sm:w-15 sm:h-15 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-terracotta text-white ring-4 ring-brand-highlight'
                    : 'bg-[#171717] dark:bg-white text-white dark:text-[#171717]'
                }`}
              >
                <Plus className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.6} />
              </motion.div>
            )}
          </NavLink>

          {/* About Link (Right) */}
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-w-[56px] py-1 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta rounded-xl ${
                isActive
                  ? 'text-[#171717] dark:text-[#F8F5F1]'
                  : 'text-[#171717]/75 dark:text-[#F8F5F1]/75 hover:text-[#171717] dark:hover:text-[#F8F5F1]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <User
                  className="w-5 h-5 sm:w-5.5 sm:h-5.5 transition-transform"
                  strokeWidth={isActive ? 2.6 : 2.2}
                />
                <span className="text-[11px] sm:text-xs mt-0.5 tracking-tight font-bold text-[#171717] dark:text-[#F8F5F1]">
                  About
                </span>
              </>
            )}
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
