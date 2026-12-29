import { AlertCircle, CheckCircle2, LoaderCircle, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/ui/Card'
import { useContact } from '../../hooks/useContact'
import type { ContactFormValues } from '../../lib/validations/contact.schema'

const initialValues: ContactFormValues = { name: '', email: '', subject: '', message: '' }

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues)
  const [honeypot, setHoneypot] = useState('')
  const {
    clearFieldError,
    errors,
    formError,
    isConfigured,
    isSubmitting,
    notificationStatus,
    submit,
    successMessage,
  } = useContact()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const wasSent = await submit(values, { honeypot })
    if (wasSent) {
      setValues(initialValues)
      setHoneypot('')
    }
  }

  const updateValue = (field: keyof ContactFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    clearFieldError(field)
  }

  const inputClass = (field: keyof ContactFormValues) =>
    `w-full border bg-ivory text-sm font-normal text-charcoal outline-none transition-colors placeholder:text-charcoal/40 focus:ring-3 ${
      errors[field]
        ? 'border-red-700 focus:border-red-700 focus:ring-red-200'
        : 'border-brown-light/70 focus:border-brown focus:ring-brown/20'
    }`

  const trimmedMessageLength = values.message.trim().length

  return (
    <Card as="form" className="p-6 sm:p-8" noValidate onSubmit={handleSubmit}>
      {!isConfigured ? (
        <p className="mb-6 rounded-button border border-brown-light/60 bg-beige/55 px-4 py-3 text-xs leading-5 text-charcoal/80">
          Supabase is not configured in <code>.env.local</code> yet. Client-side validation works
          locally; real message storage requires <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>.
        </p>
      ) : null}

      {/* Hidden honeypot field for automated spam filtering */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="website">Website</label>
        <input
          autoComplete="off"
          id="website"
          name="website"
          onChange={(event) => setHoneypot(event.target.value)}
          tabIndex={-1}
          type="text"
          value={honeypot}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-semibold text-charcoal" htmlFor="name">
            Name <span aria-hidden="true" className="text-brown-dark">*</span>
          </label>
          <input
            aria-describedby={errors.name ? 'name-error' : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            className={`h-11 rounded-button px-3.5 ${inputClass('name')}`}
            id="name"
            maxLength={80}
            name="name"
            onChange={(event) => updateValue('name', event.target.value)}
            placeholder="Your name"
            required
            type="text"
            value={values.name}
          />
          {errors.name ? (
            <span className="text-xs font-medium text-red-700" id="name-error" role="alert">
              {errors.name}
            </span>
          ) : null}
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-semibold text-charcoal" htmlFor="email">
            Email <span aria-hidden="true" className="text-brown-dark">*</span>
          </label>
          <input
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            className={`h-11 rounded-button px-3.5 ${inputClass('email')}`}
            id="email"
            maxLength={254}
            name="email"
            onChange={(event) => updateValue('email', event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={values.email}
          />
          {errors.email ? (
            <span className="text-xs font-medium text-red-700" id="email-error" role="alert">
              {errors.email}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 grid gap-2">
        <label className="text-sm font-semibold text-charcoal" htmlFor="subject">
          Subject <span aria-hidden="true" className="text-brown-dark">*</span>
        </label>
        <input
          aria-describedby={errors.subject ? 'subject-error' : undefined}
          aria-invalid={Boolean(errors.subject)}
          className={`h-11 rounded-button px-3.5 ${inputClass('subject')}`}
          id="subject"
          maxLength={120}
          name="subject"
          onChange={(event) => updateValue('subject', event.target.value)}
          placeholder="What would you like to discuss?"
          required
          type="text"
          value={values.subject}
        />
        {errors.subject ? (
          <span className="text-xs font-medium text-red-700" id="subject-error" role="alert">
            {errors.subject}
          </span>
        ) : null}
      </div>

      <div className="mt-5 grid gap-2">
        <label className="text-sm font-semibold text-charcoal" htmlFor="message">
          Message <span aria-hidden="true" className="text-brown-dark">*</span>
        </label>
        <textarea
          aria-describedby={errors.message ? 'message-error message-limit' : 'message-limit'}
          aria-invalid={Boolean(errors.message)}
          className={`min-h-36 resize-y rounded-button px-3.5 py-3 leading-6 ${inputClass('message')}`}
          id="message"
          maxLength={2000}
          name="message"
          onChange={(event) => updateValue('message', event.target.value)}
          placeholder="Tell me a little about your idea or opportunity."
          required
          value={values.message}
        />
        <div className="flex items-start justify-between gap-4 text-xs">
          {errors.message ? (
            <span className="font-medium text-red-700" id="message-error" role="alert">
              {errors.message}
            </span>
          ) : (
            <span className="text-taupe" id="message-limit">
              Minimum 20 characters, up to 2,000.
            </span>
          )}
          <span className="shrink-0 text-taupe" id={errors.message ? 'message-limit' : undefined}>
            {trimmedMessageLength}/2000
          </span>
        </div>
      </div>

      {formError ? (
        <p
          className="mt-5 flex gap-2 rounded-button border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800"
          role="alert"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
          {formError}
        </p>
      ) : null}

      {successMessage ? (
        <p
          className={`mt-5 flex gap-2 rounded-button border px-3.5 py-3 text-sm font-medium ${
            notificationStatus === 'failed' || notificationStatus === 'pending' || notificationStatus === 'skipped'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-green-200 bg-green-50 text-green-800'
          }`}
          role="status"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
          {successMessage}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-taupe">Fields marked with * are required.</p>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" size={16} /> Sending…
            </>
          ) : (
            <>
              <Send aria-hidden="true" size={16} /> Send message
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
