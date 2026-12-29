import { useEffect, useRef, useState } from 'react'
import { isAppError, isAbortError, toUserErrorMessage } from '../lib/errors'
import {
  validateContactInput,
  type ContactFieldErrors,
  type ContactFormValues,
} from '../lib/validations/contact.schema'
import {
  isContactDeliveryConfigured,
  submitContactMessage,
} from '../services/contact.service'

export type ContactErrors = ContactFieldErrors

export function useContact() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const isConfigured = isContactDeliveryConfigured()

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const submit = async (values: ContactFormValues): Promise<boolean> => {
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsSubmitting(true)
    setErrors({})
    setFormError(null)
    setSuccessMessage(null)

    const validation = validateContactInput(values)
    if (!validation.success) {
      setErrors(validation.fieldErrors)
      setIsSubmitting(false)
      return false
    }

    try {
      const result = await submitContactMessage(validation.data, { signal: controller.signal })
      if (result.status === 'confirmed') {
        setSuccessMessage(result.message)
        return true
      }

      setFormError('Your message could not be confirmed. Please try again later.')
      return false
    } catch (error) {
      if (isAbortError(error)) return false

      if (isAppError(error) && error.fieldErrors) {
        setErrors(error.fieldErrors as ContactErrors)
      }

      setFormError(
        toUserErrorMessage(
          error,
          'Something went wrong while sending your message. Please try again later.',
        ),
      )
      return false
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
      setIsSubmitting(false)
    }
  }

  const clearFieldError = (field: keyof ContactFormValues) => {
    setErrors((current) => {
      if (!current[field]) return current
      const { [field]: _, ...remaining } = current
      return remaining
    })
  }

  return {
    clearFieldError,
    errors,
    formError,
    isConfigured,
    isSubmitting,
    submit,
    successMessage,
  }
}
