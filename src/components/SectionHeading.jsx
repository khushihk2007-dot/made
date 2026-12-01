/**
 * SectionHeading Component
 * Standardized typography heading for application sections.
 */
export default function SectionHeading({
  title,
  subtitle,
  action,
  className = '',
}) {
  return (
    <div className={`flex items-end justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-text-primary">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}
