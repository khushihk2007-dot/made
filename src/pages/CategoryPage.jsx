import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Brain,
  Globe,
  Radio,
  Palette,
  Terminal,
  FlaskConical,
  Clock,
  Sparkles,
} from 'lucide-react'
import ProjectCard from '../components/ProjectCard'
import { useProjects } from '../hooks/useProjects'
import { categories } from '../data/categories'

// Map category icons
const CATEGORY_ICONS = {
  'ai-innovation': Brain,
  'web-product': Globe,
  'iot-hardware': Radio,
  'creative-design': Palette,
  'tools-utilities': Terminal,
  'learning-experiments': FlaskConical,
  'pending-verification': Clock,
}

export default function CategoryPage() {
  const { categoryId } = useParams()
  const { projects } = useProjects()

  // Find category data
  const category = categories.find((cat) => cat.id === categoryId)

  // Find all projects in this category
  const categoryProjects = projects.filter((p) => p.category === categoryId)

  const Icon = (category && CATEGORY_ICONS[category.id]) || Sparkles

  if (!category) {
    return (
      <div className="py-12 px-4 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-text-primary">
          Category Not Found
        </h2>
        <p className="text-sm text-text-secondary max-w-xs mx-auto">
          The category you are looking for does not exist in the project library.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-text-primary text-surface-main text-xs font-semibold shadow-sm hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Explore</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between pt-1">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta rounded-lg px-1 py-0.5"
        >
          <ArrowLeft className="w-4 h-4 text-brand-terracotta" strokeWidth={2.5} />
          <span>Explore All Categories</span>
        </Link>

        {/* Project count badge */}
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-surface-chip text-text-secondary border border-border-subtle">
          {categoryProjects.length} {categoryProjects.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      {/* Category Header Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="p-5 sm:p-6 rounded-3xl bg-surface-card border border-border-subtle shadow-card-soft space-y-3"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: `${category.accentColor}20`,
              color: category.accentColor,
            }}
          >
            <Icon className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-text-primary tracking-tight leading-tight">
              {category.name}
            </h1>
            <p className="text-xs text-text-secondary font-medium mt-0.5">
              Category Collection &bull; {categoryProjects.length} Software {categoryProjects.length === 1 ? 'Entry' : 'Entries'}
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed pt-1">
          {category.description}
        </p>
      </motion.section>

      {/* Projects Stack in this Category */}
      <section aria-label={`${category.name} Projects`} className="space-y-3.5">
        {categoryProjects.length > 0 ? (
          categoryProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <ProjectCard project={project} showDetails={true} />
            </motion.div>
          ))
        ) : (
          <div className="py-10 px-4 text-center rounded-2xl bg-surface-card border border-border-subtle text-text-secondary text-xs">
            No projects currently categorized under {category.name}.
          </div>
        )}
      </section>
    </div>
  )
}
