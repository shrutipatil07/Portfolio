import { Download, ExternalLink, FileText } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Card } from '../components/ui/Card'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProfile } from '../hooks/useProfile'

export function Resume() {
  const { data: profile, error, isLoading, retry } = useProfile()
  useDocumentTitle('Resume', profile?.name)
  const resumeUrl = profile?.resumeUrl ?? null

  return (
    <MainLayout
      contained={false}
      name={profile?.name}
      role={profile?.role}
      socialLinks={profile?.socialLinks}
    >
      <Container>
        <section className="flex flex-col gap-7 pb-10 pt-14 sm:pb-14 sm:pt-20 lg:flex-row lg:items-end lg:justify-between lg:pt-24">
          <div>
            <p className="eyebrow mb-5">Résumé</p>
            <h1 className="heading-display text-4xl text-charcoal sm:text-6xl">
              A concise record of <span className="text-brown-dark">the work so far.</span>
            </h1>
          </div>
          {resumeUrl ? (
            <div className="flex flex-wrap gap-3">
              <a
                className="button button-secondary shrink-0"
                href={resumeUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ExternalLink aria-hidden="true" size={16} /> Open PDF
              </a>
              <a className="button button-primary shrink-0" download href={resumeUrl}>
                <Download aria-hidden="true" size={17} /> Download PDF
              </a>
            </div>
          ) : null}
        </section>

        <section className="border-t border-brown-light/45 pb-[var(--spacing-section)] pt-8 sm:pt-12">
          <AsyncContent
            emptyDescription="Upload your PDF to the Supabase 'resume' Storage bucket and save its URL in public.profiles.resume_url."
            emptyTitle="No résumé uploaded yet"
            error={error}
            isEmpty={!resumeUrl}
            isLoading={isLoading}
            onRetry={retry}
          >
            {resumeUrl ? (
              <>
                <div className="mb-4 flex items-center gap-2 text-sm text-taupe">
                  <FileText aria-hidden="true" className="text-brown-dark" size={16} />
                  Résumé PDF preview
                </div>

                {/* Desktop/tablet embedded preview */}
                <div className="hidden overflow-hidden rounded-card border border-brown-light/60 bg-beige shadow-card sm:block">
                  <iframe
                    className="h-[46rem] w-full bg-ivory lg:h-[54rem]"
                    src={resumeUrl}
                    title={`${profile?.name ?? 'Portfolio'} résumé PDF preview`}
                  >
                    <p className="p-6 text-sm text-charcoal/75">
                      Your browser cannot preview this PDF inline.{' '}
                      <a className="font-semibold text-brown-dark underline" href={resumeUrl}>
                        Download the résumé instead.
                      </a>
                    </p>
                  </iframe>
                </div>

                {/* Mobile-friendly fallback card */}
                <Card className="p-7 text-center sm:hidden">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-beige text-brown-dark">
                    <FileText aria-hidden="true" size={22} strokeWidth={1.6} />
                  </span>
                  <h2 className="heading-display mt-5 text-2xl text-charcoal">
                    View or save résumé
                  </h2>
                  <p className="mt-2.5 text-sm leading-6 text-charcoal/70">
                    Mobile browsers handle full PDF documents best in a dedicated viewer or
                    download.
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    <a
                      className="button button-primary w-full"
                      href={resumeUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <ExternalLink aria-hidden="true" size={16} /> Open PDF
                    </a>
                    <a className="button button-secondary w-full" download href={resumeUrl}>
                      <Download aria-hidden="true" size={16} /> Download PDF
                    </a>
                  </div>
                </Card>
              </>
            ) : null}
          </AsyncContent>
        </section>
      </Container>
    </MainLayout>
  )
}
