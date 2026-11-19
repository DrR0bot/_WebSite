// Documents listed on /insights/resources. Each `id` must also exist in
// api/_lib/resources.ts, which holds the file locations.

export type ResourceCategory = 'White Paper' | 'Investor Materials' | 'Product Sheet' | 'Case Study'

/**
 * - `gated`: instant download after the form.
 * - `confidential`: a personal, expiring link is emailed to the visitor.
 */
export type ResourceAccess = 'gated' | 'confidential'

export interface Resource {
  id: string
  title: string
  description: string
  category: ResourceCategory
  access: ResourceAccess
  date: string
  fileSize?: string
  featured?: boolean
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'White Paper',
  'Investor Materials',
  'Product Sheet',
  'Case Study',
]

export const VISITOR_TYPES = ['Investor', 'Partner', 'Customer', 'Press', 'Other'] as const

export const resources: Resource[] = [
  {
    id: 'nervous-system-for-machines',
    title: 'Nervous System for Machines',
    description:
      'An in-depth look at how Hyve Dynamics is building the nervous system for machines — conformable, high-density sensing arrays that deliver real-time pressure, temperature and strain data across any surface. This paper explores the architecture, applications and transformative potential of the Haptic Matrix platform.',
    category: 'White Paper',
    access: 'gated',
    date: '2025-01-01',
    fileSize: '2.4 MB',
    featured: true,
  },
  {
    id: 'physical-ai-intro-2026',
    title: 'Hyve Dynamics: Physical AI Introduction 2026',
    description:
      'Our introduction for investors and strategic partners: how the Haptic Matrix acts as the nervous system for machines, giving AI systems real-time perception of the physical world, where the technology is validated today, and where we are heading next.',
    category: 'Investor Materials',
    access: 'confidential',
    date: '2026-11-19',
  },
]
