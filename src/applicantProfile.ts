import { webUrl } from './links'

/**
 * What `ApplicantProfileView` of `@atsig/frontend-core/ui` shows of an applicant: the
 * profile with every section (the `ApplicantCompleteRead` of the applications-api fits).
 * A file is the key of an object of the storage: the app turns it into a link when asked.
 */
export interface ApplicantProfileData {
  first_name: string
  last_name: string
  email: string
  phone: string
  has_whatsapp: boolean
  has_viber: boolean
  date_of_birth: string
  place_of_birth: string
  gender: string
  nationalities?: readonly string[] | null | undefined
  id_number: string
  linkedin_profile?: string | null | undefined
  scholar_profile?: string | null | undefined
  scopus_profile?: string | null | undefined
  cv?: string | null | undefined
  contact_infos: readonly {
    id: number
    address: string
    postal_code: string
    city: string
    country: string
    type: string
    phone?: string | null | undefined
  }[]
  education_degrees: readonly {
    id: number
    title: string
    degree_type: string
    institution: string
    department: string
    country: string
    enrollment_date: string
    graduation_date: string
    grade: string
    dissertation_title?: string | null | undefined
    degree_file?: string | null | undefined
    dissertation_file?: string | null | undefined
  }[]
  language_degrees: readonly {
    id: number
    language: string
    title: string
    acquisition_date: string
    score: string
    degree_file?: string | null | undefined
  }[]
  work_experiences: readonly {
    id: number
    position: string
    organization: string
    city: string
    country: string
    start_date: string
    end_date?: string | null | undefined
    job_description?: string | null | undefined
    work_experience_file?: string | null | undefined
  }[]
  certifications: readonly {
    id: number
    name: string
    issue_organization: string
    issue_date: string
    is_expiring: boolean
    end_date?: string | null | undefined
    credential_id?: string | null | undefined
    credential_url?: string | null | undefined
    certification_file?: string | null | undefined
  }[]
  other_documents: readonly {
    id: number
    title: string
    document_file?: string | null | undefined
  }[]
}

/** The profiles of the applicant on other sites that are web addresses (LinkedIn, ...) */
export function applicantProfileLinks(
  profile: Pick<ApplicantProfileData, 'linkedin_profile' | 'scholar_profile' | 'scopus_profile'>
): { label: string; href: string }[] {
  return [
    { label: 'LinkedIn', href: webUrl(profile.linkedin_profile) },
    { label: 'Google Scholar', href: webUrl(profile.scholar_profile) },
    { label: 'Scopus', href: webUrl(profile.scopus_profile) },
  ].filter((link): link is { label: string; href: string } => !!link.href)
}

/** The digits of a phone, for a WhatsApp or Viber link */
export function phoneDigits(phone: string | null | undefined): string {
  return (phone ?? '').replace(/\D/g, '')
}
