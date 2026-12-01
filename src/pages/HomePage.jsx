import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SearchX, Sparkles, ArrowRight } from 'lucide-react'
import SearchBar from '../components/SearchBar'
import CategoryChip from '../components/CategoryChip'
import ProjectCard from '../components/ProjectCard'
import { useProjects } from '../hooks/useProjects'
import { categories } from '../data/categories'

// Filter categories for the UI: Only verified categories are presented in normal category filters
const UI_CATEGORIES = [
  { id: 'all', name: 'All' },
  ...categories.filter((cat) => cat.id !== 'pending-verification'),
]

/**
 * HomePage Component
 * Main Personal Project Library view featuring search, horizontal category filters,
 * custom-illustrated project cards, and live project launching.
 */
export default function HomePage() {
  const { projects } = useProjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Filter projects by category and real-time search query
  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return projects.filter((project) => {
      // 1. Category Matching
      // 'all' includes every project (including pending verification)
      const matchesCategory =
        selectedCategory === 'all' || project.category === selectedCategory

      if (!matchesCategory) return false

      // 2. Search Query Matching
      if (!query) return true

      const nameMatch = project.name.toLowerCase().includes(query)
      const taglineMatch = project.tagline?.toLowerCase().includes(query)
      const shortDescMatch = project.shortDescription?.toLowerCase().includes(query)
      const descMatch = project.description?.toLowerCase().includes(query)
      const techMatch = project.technologies?.some((tech) =>
        tech.toLowerCase().includes(query)
      )

      return nameMatch || taglineMatch || shortDescMatch || descMatch || techMatch
    })
  }, [projects, searchQuery, selectedCategory])

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Search Bar */}
      <section aria-label="Search Library">
        <SearchBar
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
          onFilterClick={() => {}}
          placeholder="Search projects..."
        />
      </section>

      {/* Horizontally Scrollable Category Chips */}
      <section aria-label="Project Categories" className="overflow-x-auto no-scrollbar -mx-4 px-4 py-1">
        <div className="flex items-center gap-2">
          {UI_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? projects.length
                : projects.filter((p) => p.category === cat.id).length

            return (
              <CategoryChip
                key={cat.id}
                label={cat.name}
                count={count}
                active={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              />
            )
          })}
        </div>
      </section>

      {/* Active Category Quick Link */}
      {selectedCategory !== 'all' && (
        <div className="flex items-center justify-between text-xs px-1 text-text-secondary">
          <span>Filtering {UI_CATEGORIES.find((c) => c.id === selectedCategory)?.name}</span>
          <Link
            to={`/category/${selectedCategory}`}
            className="font-semibold text-brand-terracotta hover:underline inline-flex items-center gap-0.5"
          >
            <span>View dedicated category screen</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Projects Library Cards Stack */}
      <section aria-label="Projects Library" className="pt-1">
        {filteredProjects.length > 0 ? (
          <motion.div
            layout
            className="space-y-3.5 sm:space-y-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.25) }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Empty Search / Filter State */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-12 px-6 rounded-3xl bg-surface-card border border-border-subtle shadow-card-soft text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-brand-highlight text-brand-terracotta mx-auto flex items-center justify-center">
              <SearchX className="w-6 h-6" strokeWidth={2.2} />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-text-primary">
                No projects found
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary max-w-xs mx-auto">
                No software projects match &ldquo;{searchQuery}&rdquo; in this category.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-text-primary text-surface-main text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
              <span>Reset filters</span>
            </button>
          </motion.div>
        )}
      </section>
    </div>
  )
}
