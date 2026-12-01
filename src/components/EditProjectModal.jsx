import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check } from 'lucide-react'

/**
 * EditProjectModal
 * Accessible modal allowing users to edit a project's name and short description.
 * Changes persist to localStorage and update the UI reactively.
 */
export default function EditProjectModal({
  isOpen,
  project,
  onClose,
  onSave,
}) {
  const [name, setName] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [error, setError] = useState('')

  // Pre-populate fields whenever modal opens or project changes
  useEffect(() => {
    if (project) {
      setName(project.name || '')
      setShortDescription(project.shortDescription || '')
      setError('')
    }
  }, [project, isOpen])

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !project) return null

  const handleSave = (e) => {
    e.preventDefault()
    e.stopPropagation()

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Project name is required and cannot be empty.')
      return
    }

    onSave({
      name: trimmedName,
      shortDescription: shortDescription.trim(),
    })
    onClose()
  }

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-project-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-[28px] bg-[#FAF5F0] dark:bg-[#1E1E24] text-[#171717] dark:text-[#F8F5F1] p-6 shadow-2xl border border-border-subtle"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div>
              <h2
                id="edit-project-modal-title"
                className="font-display font-extrabold text-xl tracking-tight"
              >
                Edit Project
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Update name and short description for this device
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onClose()
              }}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            {/* Project Name */}
            <div>
              <label
                htmlFor="project-name-input"
                className="block text-xs font-semibold text-text-primary mb-1.5"
              >
                Project Name <span className="text-brand-terracotta">*</span>
              </label>
              <input
                id="project-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
                placeholder="e.g. ShilpaScan"
                autoFocus
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-[#2A2A32] border transition-colors focus:outline-none focus:ring-2 focus:ring-brand-terracotta ${
                  error
                    ? 'border-red-500 dark:border-red-400'
                    : 'border-border-subtle focus:border-brand-terracotta'
                }`}
              />
              {error && (
                <p className="mt-1 text-xs text-red-500 dark:text-red-400 font-medium">
                  {error}
                </p>
              )}
            </div>

            {/* Short Description */}
            <div>
              <label
                htmlFor="project-desc-input"
                className="block text-xs font-semibold text-text-primary mb-1.5"
              >
                Short Description
              </label>
              <textarea
                id="project-desc-input"
                rows={3}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Provide a concise description of what this project does..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-[#2A2A32] border border-border-subtle focus:border-brand-terracotta transition-colors focus:outline-none focus:ring-2 focus:ring-brand-terracotta resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border-subtle">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-brand-terracotta hover:bg-brand-terracotta/90 text-white shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracotta"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  )
}
