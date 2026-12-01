import { Outlet } from 'react-router-dom'
import MadeLogo from '../components/MadeLogo'
import ThemeToggle from '../components/ThemeToggle'
import BottomNavigation from '../components/BottomNavigation'

/**
 * RootLayout
 * Mobile-first application shell featuring MadeLogo header, ThemeToggle,
 * scrollable main content, and pinned BottomNavigation.
 */
export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-main text-text-primary transition-colors duration-200">
      {/* Top Header */}
      <header className="safe-pt w-full sticky top-0 z-30 bg-surface-main/90 dark:bg-surface-main/90 backdrop-blur-md border-b border-border-subtle transition-colors">
        <div className="max-w-md mx-auto px-5 py-3 flex items-center justify-between">
          <MadeLogo size="md" />
          <ThemeToggle />
        </div>
      </header>

      {/* Main content viewport */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-4 pb-32">
        <Outlet />
      </main>

      {/* Primary Bottom Navigation */}
      <BottomNavigation />
    </div>
  )
}
