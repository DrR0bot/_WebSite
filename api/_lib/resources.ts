// Server-side resource catalogue. Keys must match the `id` values in
// src/data/resources.ts. Private Blob pathnames live only here so they never
// reach the browser bundle.

interface GatedResource {
  title: string
  access: 'gated'
  /** Path under /public, returned to the browser after the form is submitted. */
  publicPath: string
}

interface ConfidentialResource {
  title: string
  access: 'confidential'
  /** Pathname inside the private Vercel Blob store. */
  blobPathname: string
  /** Filename the visitor's browser saves the download as. */
  fileName: string
}

export type ServerResource = GatedResource | ConfidentialResource

const RESOURCES = new Map<string, ServerResource>([
  [
    'nervous-system-for-machines',
    {
      title: 'Nervous System for Machines',
      access: 'gated',
      publicPath: '/white-papers/hyve-dynamics-nervous-system-for-machines.pdf',
    },
  ],
  [
    'physical-ai-intro-2026',
    {
      title: 'Hyve Dynamics: Physical AI Introduction 2026',
      access: 'confidential',
      blobPathname: 'Hyve Dynamics Physical AI Intro_2026.pdf',
      fileName: 'Hyve-Dynamics-Physical-AI-Intro-2026.pdf',
    },
  ],
])

export function getResource(id: unknown): ServerResource | null {
  if (typeof id !== 'string') return null
  return RESOURCES.get(id) ?? null
}
