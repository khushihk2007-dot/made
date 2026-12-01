import { Link } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading'

export default function NotFoundPage() {
  return (
    <div className="py-12 text-center space-y-4">
      <SectionHeading
        title="404"
        subtitle="This page does not exist in the project library"
        className="justify-center"
      />
      <Link
        to="/"
        className="inline-block px-5 py-2.5 rounded-full bg-text-primary text-surface-main text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
      >
        Back to Library
      </Link>
    </div>
  )
}
