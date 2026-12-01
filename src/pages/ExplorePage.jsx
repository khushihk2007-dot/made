import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Brain,
  Globe,
  Radio,
  Palette,
  Terminal,
  FlaskConical,
  Clock,
  Sparkles,
} from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import ProjectCard from '../components/ProjectCard'
import { useProjects } from '../hooks/useProjects'
import { categories } from '../data/categories'

// Map icons to categories
const CATEGORY_ICONS = {
  'ai-innovation': Brain,
  'web-product': Globe,
  'iot-hardware': Radio,
  'creative-design': Palette,
  'tools-utilities': Terminal,
  'learning-experiments': FlaskConical,
  'pending-verification': Clock,
}

export default function ExplorePage() {
  const { projects } = useProjects()

  // 1. Featured projects
  const featuredProjects = projects.filter((p) => p.featured)

  // 2. Recent projects (subset of verified projects)
  const recentProjects = projects.filter((p) => p.year === 2026).slice(0, 4)

  return (
    <div className="space-y-8 pb-4">
      {/* Header Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-1.5 pt-1"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-highlight/70 text-brand-terracotta text-xs font-bold tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
          <span>Curated Discovery</span>
        </div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-text-primary tracking-tight">
          Explore
        </h1>
        <p className="text-sm text-text-secondary font-medium">
          Find something worth exploring.
        </p>
      </motion.section>

      {/* Browse by Category Section */}
      <section aria-label="Browse by Category" className="space-y-3.5">
        <SectionHeading
          title="Browse by Category"
          subtitle="Explore projects organized by discipline and focus"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {categories.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[cat.id] || Sparkles
            const count = projects.filter((p) => p.category === cat.id).length

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
              >
                <Link
                  to={`/category/${cat.id}`}
                  className="group block p-4 rounded-2xl bg-surface-card border border-border-subtle shadow-card-soft hover:shadow-card-hover hover:border-brand-terracotta/40 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
                        style={{
                          backgroundColor: `${cat.accentColor}20`,
                          color: cat.accentColor,
                        }}
                      >
                        <Icon className="w-5 h-5" strokeWidth={2.2} />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm sm:text-base text-text-primary group-hover:text-brand-terracotta transition-colors leading-tight">
                          {cat.name}
                        </h3>
                        <span className="text-[11px] font-medium text-text-secondary">
                          {count} {count === 1 ? 'project' : 'projects'}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-brand-terracotta group-hover:translate-x-0.5 transition-all mt-1" />
                  </div>
                  <p className="text-xs text-text-secondary mt-2.5 line-clamp-1 opacity-90">
                    {cat.description}
                  </p>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Featured Projects Section */}
      <section aria-label="Featured Projects" className="space-y-3.5">
        <SectionHeading
          title="Featured Projects"
          subtitle="Flagship applications and standout experiments"
        />

        <div className="space-y-3">
          {featuredProjects.slice(0, 4).map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Category Collections Showcase */}
      <section aria-label="Category Collections" className="space-y-6">
        <SectionHeading
          title="Category Collections"
          subtitle="Curated slices from the 22-project library"
        />

        {categories
          .filter((cat) => cat.id !== 'pending-verification')
          .slice(0, 3)
          .map((cat) => {
            const catProjects = projects.filter((p) => p.category === cat.id)
            if (catProjects.length === 0) return null

            return (
              <div key={cat.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <h3 className="font-display font-bold text-base text-text-primary">
                      {cat.name}
                    </h3>
                  </div>
                  <Link
                    to={`/category/${cat.id}`}
                    className="text-xs font-semibold text-brand-terracotta hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>View all ({catProjects.length})</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {catProjects.slice(0, 2).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )
          })}
      </section>

      {/* Recently Added Section */}
      <section aria-label="Recently Added" className="space-y-3.5">
        <SectionHeading
          title="Recently Added"
          subtitle="Latest software additions and experimental releases"
        />

        <div className="space-y-3">
          {recentProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  )
}
