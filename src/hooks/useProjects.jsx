import { createContext, useContext, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { projects as initialProjects } from '../data/projects'

const ProjectsContext = createContext({
  projects: initialProjects,
  updateProject: () => {},
  deleteProject: () => {},
  resetOverrides: () => {},
  showToast: () => {},
})

const STORAGE_KEY = 'made_project_overrides'
const DELETED_STORAGE_KEY = 'made_deleted_projects'

function readSafeOverrides() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return {}
    const parsed = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    return parsed
  } catch {
    return {}
  }
}

function readSafeDeletedIds() {
  try {
    const stored = localStorage.getItem(DELETED_STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0)
  } catch {
    return []
  }
}

export function ProjectsProvider({ children }) {
  const [overrides, setOverrides] = useState(readSafeOverrides)
  const [deletedIds, setDeletedIds] = useState(readSafeDeletedIds)

  const [toastMessage, setToastMessage] = useState(null)

  const showToast = (message) => {
    setToastMessage(message)
  }

  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => {
      setToastMessage(null)
    }, 2500)
    return () => clearTimeout(timer)
  }, [toastMessage])

  // Merge base projects with persistent localStorage overrides and exclude deleted projects
  const projects = initialProjects
    .filter((project) => !deletedIds.includes(project.id))
    .map((project) => {
      const override = overrides && typeof overrides === 'object' ? overrides[project.id] : null
      if (override && typeof override === 'object' && !Array.isArray(override)) {
        return {
          ...project,
          name:
            typeof override.name === 'string' && override.name.trim().length > 0
              ? override.name
              : project.name,
          shortDescription:
            typeof override.shortDescription === 'string'
              ? override.shortDescription
              : project.shortDescription,
        }
      }
      return project
    })

  const updateProject = (projectId, { name, shortDescription }) => {
    setOverrides((prev) => {
      const next = {
        ...prev,
        [projectId]: {
          ...(prev[projectId] || {}),
          name: name.trim(),
          shortDescription: typeof shortDescription === 'string' ? shortDescription.trim() : '',
        },
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch (err) {
        console.error('Failed to save project overrides to localStorage:', err)
      }
      return next
    })
  }

  const deleteProject = (projectId) => {
    if (!projectId) return
    setDeletedIds((prev) => {
      if (prev.includes(projectId)) return prev
      const next = [...prev, projectId]
      try {
        localStorage.setItem(DELETED_STORAGE_KEY, JSON.stringify(next))
      } catch (err) {
        console.error('Failed to save deleted project IDs to localStorage:', err)
      }
      return next
    })
  }

  const resetOverrides = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(DELETED_STORAGE_KEY)
    } catch {}
    setOverrides({})
    setDeletedIds([])
  }

  return (
    <ProjectsContext.Provider value={{ projects, updateProject, deleteProject, resetOverrides, showToast }}>
      {children}

      {/* Persistent floating toast notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#171717] text-white dark:bg-white dark:text-[#171717] shadow-2xl text-xs sm:text-sm font-semibold border border-white/10 dark:border-black/10"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 flex-shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </ProjectsContext.Provider>
  )
}

export function useProjects() {
  const context = useContext(ProjectsContext)
  if (!context) {
    throw new Error('useProjects must be used within a ProjectsProvider')
  }
  return context
}
