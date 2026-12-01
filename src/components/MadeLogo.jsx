/**
 * MadeLogo Component
 * Application wordmark with rounded bold typography, terracotta dot, and warm orange sparkle symbol.
 * Responds cleanly to light and dark themes.
 */
export default function MadeLogo({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-3xl sm:text-[34px]',
    lg: 'text-4xl sm:text-5xl',
  }

  const sparkleSizes = {
    sm: 'w-3.5 h-3.5 -top-1 -right-4',
    md: 'w-4 h-4 sm:w-5 sm:h-5 -top-1 sm:-top-1.5 -right-4 sm:-right-5',
    lg: 'w-6 h-6 -top-2 -right-6',
  }

  return (
    <div className={`inline-flex items-center select-none font-display font-extrabold tracking-tight ${className}`}>
      <span className={`relative leading-none text-text-primary ${sizeClasses[size] || sizeClasses.md}`}>
        Made
        <span className="text-[#C75A32]">.</span>
        {/* 4-point sparkle star symbol */}
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={`absolute ${sparkleSizes[size] || sparkleSizes.md} text-[#F3A65A]`}
        >
          <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
        </svg>
      </span>
    </div>
  )
}
