export type NotificationDeliveryStatus = 'pending' | 'sent' | 'failed' | 'skipped'

export type ContactMessage = {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactSubmissionResult = {
  status: 'confirmed'
  submittedAt: string
  message: string
  messageId?: string
  notificationStatus?: NotificationDeliveryStatus
  duplicate?: boolean
}
