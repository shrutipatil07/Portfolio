import type { SocialLink } from './profile'

/**
 * TypeScript representations matching supabase/migrations/20261229000001_initial_schema.sql
 * and compatible with @supabase/supabase-js v2 `createClient<Database>()`.
 */
export type ProfileRow = {
  id: string
  name: string
  title: string
  bio: string
  story: string | null
  profile_image: string | null
  email: string | null
  resume_url: string | null
  social_links: SocialLink[]
  interests: string[]
  development_journey: string[]
  objectives: string[]
  is_primary: boolean
  created_at: string
  updated_at: string
}

export type ProjectRow = {
  id: string
  slug: string
  title: string
  category: string
  description: string
  technologies: string[]
  image_url: string | null
  image_alt: string
  github_url: string | null
  live_url: string | null
  featured: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export type SkillRow = {
  id: string
  name: string
  category: string
  display_order: number
  created_at: string
  updated_at: string
}

export type EducationRow = {
  id: string
  institution: string
  degree: string
  field: string | null
  start_date: string | null
  end_date: string | null
  description: string
  achievements: string[]
  display_order: number
  created_at: string
  updated_at: string
}

export type ExperienceRow = {
  id: string
  organization: string
  role: string
  start_date: string
  end_date: string | null
  description: string
  responsibilities: string[]
  achievements: string[]
  display_order: number
  created_at: string
  updated_at: string
}

export type ExperienceCertificationRow = {
  id: string
  experience_id: string
  title: string
  url: string
  display_order: number
  created_at: string
}

export type ExperienceWithCertificationsRow = ExperienceRow & {
  experience_certifications?: ExperienceCertificationRow[]
}

export type MessageRow = {
  id: string
  sender_name: string
  email: string
  subject: string
  message: string
  idempotency_key: string | null
  notification_status: 'pending' | 'sent' | 'failed' | 'skipped'
  notification_attempts: number
  notification_error: string | null
  resend_email_id: string | null
  notified_at: string | null
  sender_ip_hash: string | null
  created_at: string
}

/** Browser-allowed insert payload only — tracking columns are server-managed. */
export type MessageInsert = {
  sender_name: string
  email: string
  subject: string
  message: string
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Partial<ProfileRow> & Pick<ProfileRow, 'name' | 'title' | 'bio'>
        Update: Partial<ProfileRow>
        Relationships: []
      }
      projects: {
        Row: ProjectRow
        Insert: Partial<ProjectRow> & Pick<ProjectRow, 'slug' | 'title' | 'category' | 'description'>
        Update: Partial<ProjectRow>
        Relationships: []
      }
      skills: {
        Row: SkillRow
        Insert: Partial<SkillRow> & Pick<SkillRow, 'name' | 'category'>
        Update: Partial<SkillRow>
        Relationships: []
      }
      education: {
        Row: EducationRow
        Insert: Partial<EducationRow> & Pick<EducationRow, 'institution' | 'degree' | 'description'>
        Update: Partial<EducationRow>
        Relationships: []
      }
      experience: {
        Row: ExperienceRow
        Insert: Partial<ExperienceRow> & Pick<ExperienceRow, 'organization' | 'role' | 'start_date' | 'description'>
        Update: Partial<ExperienceRow>
        Relationships: []
      }
      experience_certifications: {
        Row: ExperienceCertificationRow
        Insert: Partial<ExperienceCertificationRow> & Pick<ExperienceCertificationRow, 'experience_id' | 'title' | 'url'>
        Update: Partial<ExperienceCertificationRow>
        Relationships: [
          {
            foreignKeyName: 'experience_certifications_experience_id_fkey'
            columns: ['experience_id']
            isOneToOne: false
            referencedRelation: 'experience'
            referencedColumns: ['id']
          },
        ]
      }
      messages: {
        Row: MessageRow
        Insert: MessageInsert
        Update: Partial<MessageRow>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
