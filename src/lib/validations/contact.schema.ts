import { z } from 'zod'

export const CONTACT_FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 120,
  messageMin: 20,
  messageMax: 2000,
} as const

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required.')
    .min(CONTACT_FIELD_LIMITS.nameMin, `Please enter at least ${CONTACT_FIELD_LIMITS.nameMin} characters for your name.`)
    .max(CONTACT_FIELD_LIMITS.nameMax, `Name must be ${CONTACT_FIELD_LIMITS.nameMax} characters or fewer.`),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .max(CONTACT_FIELD_LIMITS.emailMax, 'Email address is too long.')
    .email('Enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(1, 'Subject is required.')
    .min(CONTACT_FIELD_LIMITS.subjectMin, `Please enter a subject of at least ${CONTACT_FIELD_LIMITS.subjectMin} characters.`)
    .max(CONTACT_FIELD_LIMITS.subjectMax, `Subject must be ${CONTACT_FIELD_LIMITS.subjectMax} characters or fewer.`),
  message: z
    .string()
    .trim()
    .min(1, 'Message is required.')
    .min(CONTACT_FIELD_LIMITS.messageMin, `Please write a message of at least ${CONTACT_FIELD_LIMITS.messageMin} characters.`)
    .max(CONTACT_FIELD_LIMITS.messageMax, `Message must be ${CONTACT_FIELD_LIMITS.messageMax} characters or fewer.`),
})

export type ContactFormValues = z.infer<typeof contactSchema>
export type ContactFieldErrors = Partial<Record<keyof ContactFormValues, string>>

export type ContactValidationResult =
  | { success: true; data: ContactFormValues }
  | { success: false; fieldErrors: ContactFieldErrors }

export function validateContactInput(input: unknown): ContactValidationResult {
  const parsed = contactSchema.safeParse(input)
  if (parsed.success) {
    return { success: true, data: parsed.data }
  }

  const fieldErrors: ContactFieldErrors = {}
  for (const issue of parsed.error.issues) {
    const field = issue.path[0]
    if (
      typeof field === 'string' &&
      (field === 'name' || field === 'email' || field === 'subject' || field === 'message') &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message
    }
  }

  return { success: false, fieldErrors }
}
