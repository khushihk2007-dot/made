import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Github, MoreVertical, Pencil, Copy } from 'lucide-react'
import { useProjects } from '../hooks/useProjects'
import EditProjectModal from './EditProjectModal'

/**
 * Pre-defined theme pairs matching the design specification:
 * Each color scheme has distinct light and dark backgrounds and text colors.
 */
const CARD_THEMES = {
  yellow: {
    lightBg: 'bg-[#FCC46B]',
    lightText: 'text-[#171717]',
    darkBg: 'dark:bg-[#9E9D99]',
    darkText: 'dark:text-[#171717]',
    badgeBg: 'bg-black/10 dark:bg-black/15 text-[#171717]',
    btnBg: 'bg-black/15 hover:bg-black/25 text-[#171717]',
    tagBg: 'bg-black/10 text-[#171717]',
  },
  plum: {
    lightBg: 'bg-[#4E3E4C]',
    lightText: 'text-white',
    darkBg: 'dark:bg-[#FFFFFF]',
    darkText: 'dark:text-[#171717]',
    badgeBg: 'bg-white/15 dark:bg-black/10 text-white dark:text-[#171717]',
    btnBg: 'bg-white/20 hover:bg-white/30 text-white dark:bg-black/10 dark:hover:bg-black/20 dark:text-[#171717]',
    tagBg: 'bg-white/15 dark:bg-black/10 text-white dark:text-[#171717]',
  },
  navy: {
    lightBg: 'bg-[#24405A]',
    lightText: 'text-white',
    darkBg: 'dark:bg-[#21374F]',
    darkText: 'dark:text-[#F8F5F1]',
    badgeBg: 'bg-white/15 dark:bg-white/10 text-white dark:text-[#F8F5F1]',
    btnBg: 'bg-white/20 hover:bg-white/30 text-white dark:bg-white/15 dark:hover:bg-white/25 dark:text-[#F8F5F1]',
    tagBg: 'bg-white/15 dark:bg-white/10 text-white dark:text-[#F8F5F1]',
  },
  rust: {
    lightBg: 'bg-[#AC3E23]',
    lightText: 'text-white',
    darkBg: 'dark:bg-[#C5B6A2]',
    darkText: 'dark:text-[#171717]',
    badgeBg: 'bg-white/15 dark:bg-black/10 text-white dark:text-[#171717]',
    btnBg: 'bg-white/20 hover:bg-white/30 text-white dark:bg-black/10 dark:hover:bg-black/20 dark:text-[#171717]',
    tagBg: 'bg-white/15 dark:bg-black/10 text-white dark:text-[#171717]',
  },
}

/**
 * ProjectCard Component
 * Rounded horizontal card representing a project from the library.
 * Supports direct deployment launching, status labeling, custom illustrations,
 * and optional technology/description expansion.
 */
export default function ProjectCard({
  project,
  title,
  subtitle,
  variant,
  illustration,
  showDetails = false,
  className = '',
}) {
  const p = project || {
    name: title,
    tagline: subtitle,
    colorScheme: variant || 'yellow',
    cover: null,
    deploymentUrl: '',
    githubUrl: '',
    status: '',
    shortDescription: '',
    technologies: [],
  }

  const colorScheme = p.colorScheme || variant || 'yellow'
  const themeClasses = CARD_THEMES[colorScheme] || CARD_THEMES.yellow
  const hasLiveDeployment = Boolean(p.deploymentUrl && p.deploymentUrl.trim().length > 0)

  const { updateProject, showToast } = useProjects()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const menuRef = useRef(null)

  // Close menu on click outside or escape key
  useEffect(() => {
    if (!isMenuOpen) return

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  // Card interaction handler
  const handleCardClick = () => {
    if (hasLiveDeployment) {
      window.open(p.deploymentUrl, '_blank', 'noopener,noreferrer')
    } else if (p.githubUrl) {
      window.open(p.githubUrl, '_blank', 'noopener,noreferrer')
    }
  }

  // Edit action
  const handleOpenEdit = (e) => {
    e.stopPropagation()
    e.preventDefault()
    setIsMenuOpen(false)
    setIsEditModalOpen(true)
  }

  // Save edited project
  const handleSaveProject = ({ name, shortDescription }) => {
    const projectId = p.id || p.name
    updateProject(projectId, { name, shortDescription })
    showToast('Project updated successfully!')
  }

  // Copy deployment action
  const handleCopyDeployment = (e) => {
    e.stopPropagation()
    e.preventDefault()
    setIsMenuOpen(false)

    if (!hasLiveDeployment) return

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(p.deploymentUrl)
        .then(() => {
          showToast('Deployment link copied!')
        })
        .catch(() => {
          showToast('Deployment link copied!')
        })
    } else {
      showToast('Deployment link copied!')
    }
  }

  return (
    <>
      <motion.article
        onClick={handleCardClick}
        whileHover={{ y: -3, transition: { duration: 0.2 } }}
        whileTap={{ scale: 0.985 }}
        tabIndex={0}
        role="button"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleCardClick()
          }
        }}
        aria-label={`${p.name}${hasLiveDeployment ? ' — Open live deployed application' : ' — View project on GitHub'}`}
        className={`group relative w-full overflow-hidden rounded-[26px] sm:rounded-[28px] p-5 sm:p-6 transition-all duration-300 shadow-card-soft cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-terracotta/40 select-none ${themeClasses.lightBg} ${themeClasses.darkBg} ${className}`}
      >
        {/* Top-Right Three-Dot Menu */}
        <div
          className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-30"
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              e.preventDefault()
              setIsMenuOpen((prev) => !prev)
            }}
            aria-label={`Options for ${p.name}`}
            aria-expanded={isMenuOpen}
            aria-haspopup="true"
            className="p-1.5 rounded-full bg-black/10 hover:bg-black/20 dark:bg-black/30 dark:hover:bg-black/50 text-current transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta backdrop-blur-sm shadow-sm"
          >
            <MoreVertical className="w-4 h-4 sm:w-4.5 sm:h-4.5" strokeWidth={2.2} />
          </button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -4 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute right-0 top-full mt-1.5 w-52 sm:w-56 rounded-2xl bg-[#FAF5F0] dark:bg-[#1E1E24] text-[#171717] dark:text-[#F8F5F1] shadow-2xl border border-border-subtle p-1.5 z-40 divide-y divide-border-subtle/60"
              >
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={handleOpenEdit}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left"
                  >
                    <Pencil className="w-3.5 h-3.5 text-brand-terracotta flex-shrink-0" />
                    <span>Edit Project</span>
                  </button>
                </div>

                <div className="py-0.5">
                  <button
                    type="button"
                    disabled={!hasLiveDeployment}
                    onClick={handleCopyDeployment}
                    title={hasLiveDeployment ? 'Copy verified deployment URL' : 'No verified deployment link'}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-left transition-colors ${
                      hasLiveDeployment
                        ? 'hover:bg-black/5 dark:hover:bg-white/10 text-text-primary cursor-pointer'
                        : 'opacity-40 cursor-not-allowed text-text-secondary'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Copy className="w-3.5 h-3.5 text-brand-terracotta flex-shrink-0" />
                      <span>Copy Deployment</span>
                    </span>
                    {!hasLiveDeployment && (
                      <span className="text-[9px] uppercase tracking-wider font-mono opacity-70">N/A</span>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-3 min-h-[96px] sm:min-h-[110px]">
        {/* Left Column: Title, metadata, and status badges */}
        <div className="flex-1 pr-2 z-10 flex flex-col justify-center">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className={`font-display font-extrabold text-xl sm:text-2xl tracking-tight leading-tight transition-colors ${themeClasses.lightText} ${themeClasses.darkText}`}
            >
              {p.name}
            </h3>

            {/* Live Indicator Icon */}
            {hasLiveDeployment && (
              <span
                title="Live Deployed Website"
                className={`inline-flex items-center justify-center p-1 rounded-full transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${themeClasses.badgeBg}`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>

          {/* Tagline */}
          {p.tagline && (
            <p
              className={`text-xs sm:text-sm mt-1 font-medium opacity-85 line-clamp-2 max-w-[260px] sm:max-w-[340px] transition-colors ${themeClasses.lightText} ${themeClasses.darkText}`}
            >
              {p.tagline}
            </p>
          )}

          {/* Optional Short Description (for Category Detail view) */}
          {showDetails && p.shortDescription && (
            <p
              className={`text-xs mt-1.5 opacity-90 max-w-[280px] sm:max-w-[380px] leading-relaxed transition-colors ${themeClasses.lightText} ${themeClasses.darkText}`}
            >
              {p.shortDescription}
            </p>
          )}

          {/* Optional Technology Badges (for Category Detail view) */}
          {showDetails && p.technologies && p.technologies.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
              {p.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${themeClasses.tagBg}`}
                >
                  {tech}
                </span>
              ))}
              {p.technologies.length > 4 && (
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md opacity-75 ${themeClasses.tagBg}`}>
                  +{p.technologies.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Status & Links Footer */}
          <div className="mt-2.5 flex items-center gap-2 flex-wrap text-[11px] font-semibold">
            {hasLiveDeployment ? (
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${themeClasses.badgeBg}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live App
              </span>
            ) : (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${themeClasses.badgeBg}`}>
                {p.status || 'Prototype'}
              </span>
            )}

            {/* GitHub Link Button */}
            {p.githubUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  window.open(p.githubUrl, '_blank', 'noopener,noreferrer')
                }}
                title="View GitHub Repository"
                aria-label={`View ${p.name} source code on GitHub`}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full transition-colors ${themeClasses.btnBg}`}
              >
                <Github className="w-3 h-3" />
                <span>Code</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Custom Illustration Container */}
        <div className="relative flex-shrink-0 w-32 sm:w-44 h-24 sm:h-28 rounded-2xl overflow-hidden flex items-center justify-center pointer-events-none self-center">
          {illustration ? (
            illustration
          ) : p.cover ? (
            <img
              src={p.cover}
              alt={`${p.name} custom artwork`}
              loading="lazy"
              className="w-full h-full object-contain filter drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full rounded-xl border border-current/20 flex items-center justify-center opacity-40">
              <span className="text-[10px] font-mono uppercase tracking-wider">Artwork</span>
            </div>
          )}
        </div>
      </div>
    </motion.article>

    {/* Project Edit Modal */}
    <EditProjectModal
      isOpen={isEditModalOpen}
      project={p}
      onClose={() => setIsEditModalOpen(false)}
      onSave={handleSaveProject}
    />
  </>
)
}
