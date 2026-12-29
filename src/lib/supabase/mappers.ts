import type {
  EducationRow,
  ExperienceCertificationRow,
  ExperienceWithCertificationsRow,
  MessageInsert,
  ProfileRow,
  ProjectRow,
  SkillRow,
} from '../../types/database'
import type { Education } from '../../types/education'
import type { Experience } from '../../types/experience'
import type { Profile, SocialLink } from '../../types/profile'
import type { Project } from '../../types/project'
import type { SkillCategory } from '../../types/skill'
import type { ContactFormValues } from '../validations/contact.schema'
import { SUPABASE_BUCKETS, resolveStoragePublicUrl } from './client'

const SKILL_CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Programming: 'Core languages used to solve problems and build applications.',
  Frontend: 'Tools for creating responsive, approachable user interfaces.',
  Backend: 'Foundations for application logic and connected services.',
  Database: 'Technologies for structuring and working with application data.',
  Tools: 'Everyday tools that support a steady development workflow.',
  'CS Fundamentals':
    'Computer Science foundations used to understand and structure software systems.',
}

function isSafeExternalHref(href: string): boolean {
  return href.startsWith('https://') || href.startsWith('mailto:')
}

function sanitizeSocialLinks(raw: unknown): readonly SocialLink[] {
  if (!Array.isArray(raw)) return []
  const valid: SocialLink[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const candidate = item as Partial<SocialLink>
    if (
      typeof candidate.label === 'string' &&
      typeof candidate.href === 'string' &&
      isSafeExternalHref(candidate.href) &&
      (candidate.platform === 'github' ||
        candidate.platform === 'linkedin' ||
        candidate.platform === 'mail')
    ) {
      valid.push({
        label: candidate.label,
        href: candidate.href,
        platform: candidate.platform,
        placeholder: candidate.placeholder,
      })
    }
  }
  return valid
}

function formatYear(dateString: string): string {
  const year = dateString.slice(0, 4)
  return /^\d{4}$/.test(year) ? year : dateString
}

export function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  presentLabel = 'Present',
): string {
  const start = startDate ? formatYear(startDate) : ''
  const end = endDate ? formatYear(endDate) : ''

  if (start && end) return start === end ? start : `${start} — ${end}`
  if (start && !end) return `${start} — ${presentLabel}`
  if (!start && end) return end
  return ''
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    name: row.name,
    role: row.title,
    introduction: row.bio,
    story: row.story ?? '',
    profileImage: resolveStoragePublicUrl(SUPABASE_BUCKETS.profileImages, row.profile_image),
    email: row.email,
    resumeUrl: resolveStoragePublicUrl(SUPABASE_BUCKETS.resume, row.resume_url),
    interests: Array.isArray(row.interests) ? row.interests : [],
    developmentJourney: Array.isArray(row.development_journey) ? row.development_journey : [],
    objectives: Array.isArray(row.objectives) ? row.objectives : [],
    socialLinks: sanitizeSocialLinks(row.social_links),
  }
}

export function mapProjectRow(row: ProjectRow): Project {
  const githubUrl = row.github_url && row.github_url.startsWith('https://') ? row.github_url : undefined
  const rawLiveUrl = row.live_url && row.live_url.startsWith('https://') ? row.live_url : undefined
  const liveUrl = rawLiveUrl && rawLiveUrl !== githubUrl ? rawLiveUrl : undefined

  return {
    id: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    image: resolveStoragePublicUrl(SUPABASE_BUCKETS.projectImages, row.image_url),
    imageAlt: row.image_alt || `${row.title} preview`,
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    githubUrl,
    liveUrl,
    featured: row.featured,
  }
}

export function mapSkillRows(rows: readonly SkillRow[]): readonly SkillCategory[] {
  const grouped = new Map<string, SkillRow[]>()

  for (const row of rows) {
    const bucket = grouped.get(row.category) ?? []
    bucket.push(row)
    grouped.set(row.category, bucket)
  }

  return Array.from(grouped.entries()).map(([category, items]) => ({
    name: category,
    description:
      SKILL_CATEGORY_DESCRIPTIONS[category] ??
      `Technologies and concepts grouped under ${category}.`,
    technologies: [...items]
      .sort((a, b) => a.display_order - b.display_order)
      .map((item) => item.name),
  }))
}

export function mapEducationRow(row: EducationRow): Education {
  const degreeLabel =
    row.field && !row.degree.toLowerCase().includes(row.field.toLowerCase())
      ? `${row.degree} in ${row.field}`
      : row.degree

  return {
    institution: row.institution,
    degree: degreeLabel,
    period: formatDateRange(row.start_date, row.end_date, 'Present'),
    summary: row.description,
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
  }
}

export function mapExperienceRow(row: ExperienceWithCertificationsRow): Experience {
  const certifications = Array.isArray(row.experience_certifications)
    ? [...row.experience_certifications]
        .sort((a: ExperienceCertificationRow, b: ExperienceCertificationRow) => a.display_order - b.display_order)
        .filter((cert) => cert.url.startsWith('https://'))
        .map((cert) => ({ title: cert.title, url: cert.url }))
    : []

  return {
    organization: row.organization,
    position: row.role,
    duration: formatDateRange(row.start_date, row.end_date, 'Present'),
    summary: row.description,
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
    certifications: certifications.length > 0 ? certifications : undefined,
  }
}

export function mapContactToInsert(input: ContactFormValues): MessageInsert {
  return {
    sender_name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
  }
}
