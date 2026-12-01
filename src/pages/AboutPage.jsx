import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Github, Globe, ArrowUpRight, Lock } from 'lucide-react'

/**
 * Configurable External Links
 * Update PERSONAL_WEBSITE_URL here when a personal website URL is provided.
 */
export const PERSONAL_WEBSITE_URL = '' // e.g. 'https://khushi.dev' (left empty if not yet provided)
export const GITHUB_PROFILE_URL = 'https://github.com/khushihk2007-dot'
export const GITHUB_USERNAME = '@khushihk2007-dot'

/**
 * AboutPage Component
 * Minimalist About screen containing ONLY:
 * A. GitHub Profile (@khushihk2007-dot)
 * B. Personal Website navigation link
 */
export default function AboutPage() {
  const navigate = useNavigate()
  const hasWebsiteConfigured = Boolean(
    PERSONAL_WEBSITE_URL && PERSONAL_WEBSITE_URL.trim().length > 0
  )

  return (
    <div className="pt-3 pb-8 space-y-4 max-w-sm mx-auto">
      {/* Header title */}
      <div className="pb-1">
        <h1 className="font-display font-extrabold text-2xl text-text-primary tracking-tight">
          About
        </h1>
      </div>

      {/* A. GitHub Profile Element */}
      <motion.a
        href={GITHUB_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ y: -2, transition: { duration: 0.15 } }}
        whileTap={{ scale: 0.98 }}
        aria-label={`Open GitHub profile for ${GITHUB_USERNAME}`}
        className="group flex items-center justify-between p-5 rounded-3xl bg-surface-card border border-border-subtle shadow-card-soft hover:shadow-card-hover hover:border-brand-terracotta/40 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta select-none"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-text-primary group-hover:text-brand-terracotta transition-colors flex-shrink-0">
            <Github className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-text-secondary uppercase tracking-wider">
              GitHub Profile
            </span>
            <span className="font-display font-bold text-base sm:text-lg text-text-primary group-hover:text-brand-terracotta transition-colors">
              {GITHUB_USERNAME}
            </span>
          </div>
        </div>
        <ArrowUpRight
          className="w-5 h-5 text-text-secondary group-hover:text-brand-terracotta group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0"
          strokeWidth={2.4}
        />
      </motion.a>

      {/* B. Personal Website Element */}
      {hasWebsiteConfigured ? (
        <motion.a
          href={PERSONAL_WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -2, transition: { duration: 0.15 } }}
          whileTap={{ scale: 0.98 }}
          aria-label="Open Personal Website"
          className="group flex items-center justify-between p-5 rounded-3xl bg-surface-card border border-border-subtle shadow-card-soft hover:shadow-card-hover hover:border-brand-terracotta/40 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta select-none"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-brand-highlight/60 text-brand-terracotta flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
              <Globe className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div>
              <span className="block text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Personal Website
              </span>
              <span className="font-display font-bold text-base sm:text-lg text-text-primary group-hover:text-brand-terracotta transition-colors">
                {PERSONAL_WEBSITE_URL.replace(/^https?:\/\//, '')}
              </span>
            </div>
          </div>
          <ArrowUpRight
            className="w-5 h-5 text-text-secondary group-hover:text-brand-terracotta group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0"
            strokeWidth={2.4}
          />
        </motion.a>
      ) : (
        <motion.div
          whileHover={{ y: -1 }}
          className="flex items-center justify-between p-5 rounded-3xl bg-surface-card border border-border-subtle shadow-card-soft opacity-85 transition-all select-none"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-brand-highlight/60 text-brand-terracotta flex items-center justify-center flex-shrink-0">
              <Globe className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div>
              <span className="block text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Personal Website
              </span>
              <span className="font-display font-bold text-sm sm:text-base text-text-primary">
                Link to be configured
              </span>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface-chip text-text-secondary border border-border-subtle">
            Configurable
          </span>
        </motion.div>
      )}

      {/* C. My Achievements — Private Certificate Vault */}
      <section aria-labelledby="achievements-heading" className="pt-4 space-y-3">
        <h2
          id="achievements-heading"
          className="font-display font-extrabold text-lg text-text-primary tracking-tight"
        >
          My Achievements
        </h2>

        <motion.div
          whileHover={{ y: -2, transition: { duration: 0.15 } }}
          className="rounded-3xl bg-surface-card border border-border-subtle p-5 shadow-card-soft space-y-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-brand-highlight/70 text-brand-terracotta flex items-center justify-center flex-shrink-0">
              <Lock className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-text-primary">
                Private Certificate Vault
              </h3>
              <p className="text-xs text-text-secondary">
                PIN-protected storage for personal certificates
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/about/vault')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl font-display font-bold text-sm bg-brand-terracotta hover:bg-brand-terracotta/90 text-white shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
          >
            <Lock className="w-4 h-4" />
            <span>Unlock Vault</span>
          </button>
        </motion.div>
      </section>
    </div>
  )
}
