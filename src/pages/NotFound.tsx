import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout'
import { Card } from '../components/ui/Card'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFound() {
  useDocumentTitle('Page Not Found')

  return (
    <MainLayout className="grid place-items-center py-20">
      <Card className="mx-auto max-w-lg p-8 text-center sm:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-beige text-brown-dark">
          <Compass aria-hidden="true" size={22} strokeWidth={1.6} />
        </span>
        <p className="eyebrow mt-6">Error 404</p>
        <h1 className="heading-display mt-3 text-4xl text-charcoal">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-taupe">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link className="button button-primary" to="/">
            <ArrowLeft aria-hidden="true" size={16} /> Back to home
          </Link>
          <Link className="button button-secondary" to="/projects">
            View projects
          </Link>
        </div>
      </Card>
    </MainLayout>
  )
}
