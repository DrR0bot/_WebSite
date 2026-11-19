import type { VercelRequest, VercelResponse } from '@vercel/node'

import { createDownloadToken } from './_lib/download-token.js'
import {
  TEAM_ADDRESS,
  FROM_ADDRESS,
  detailsTable,
  emailLayout,
  escapeHtml,
  formatDate,
  sendEmail,
} from './_lib/email.js'
import { getResource } from './_lib/resources.js'
import { postToTeams } from './_lib/teams.js'

const SITE_URL = 'https://www.hyvedynamics.com'

const ALLOWED_ORIGINS = [
  'https://hyvedynamics.com',
  'https://www.hyvedynamics.com',
  'https://hyvedynamics.co.uk',
  'http://localhost:5173',
]

const VISITOR_TYPES = ['Investor', 'Partner', 'Customer', 'Press', 'Other']

const LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function getCorsHeaders(origin: string | undefined) {
  const allowedOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

/** Trimmed string within [min, max] characters, '' for absent optional values, null if invalid. */
function readText(value: unknown, min: number, max: number): string | null {
  if (value === undefined || value === null) return min === 0 ? '' : null
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length >= min && trimmed.length <= max ? trimmed : null
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin as string | undefined
  Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => res.setHeader(key, value))

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body || {}

  // Honeypot: hidden from humans, so any value means a bot. Pretend success.
  if (typeof body.website === 'string' && body.website.length > 0) {
    return res.status(200).json({ delivery: 'email' })
  }

  const resource = getResource(body.resourceId)
  if (!resource) {
    return res.status(404).json({ error: 'Resource not found' })
  }
  const resourceId = body.resourceId as string

  const name = readText(body.name, 2, 80)
  const email = readText(body.email, 3, 254)
  const company = readText(body.company, 0, 100)
  const role = readText(body.role, 0, 100)
  const visitorType = body.visitorType

  if (name === null) {
    return res.status(400).json({ error: 'Valid name is required (2-80 characters)' })
  }
  if (email === null || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Valid email is required' })
  }
  if (company === null || role === null) {
    return res.status(400).json({ error: 'Company and role must be under 100 characters' })
  }
  if (typeof visitorType !== 'string' || !VISITOR_TYPES.includes(visitorType)) {
    return res.status(400).json({ error: 'Please select who you are' })
  }
  const contactConsent = body.contactConsent === true

  const lead: Array<[string, string]> = [
    ['Name', name],
    ['Email', email],
    ['Company', company],
    ['Role', role],
    ['Visitor type', visitorType],
    ['Follow-up consent', contactConsent ? 'Yes' : 'No'],
    ['Document', resource.title],
  ]

  try {
    if (resource.access === 'gated') {
      const details = [...lead, ['Delivery', 'Instant download']] satisfies Array<[string, string]>
      await Promise.all([
        sendEmail({
          from: FROM_ADDRESS,
          to: TEAM_ADDRESS,
          replyTo: email,
          subject: `Resource download: ${resource.title} (${visitorType})`,
          html: emailLayout('New Resource Download', detailsTable(details)),
        }),
        postToTeams(`Resource download: ${resource.title}`, details),
      ])
      return res.status(200).json({ delivery: 'download', url: resource.publicPath })
    }

    const expiresAt = Date.now() + LINK_TTL_MS
    const token = createDownloadToken({ rid: resourceId, email, exp: expiresAt })
    const linkBase = origin && ALLOWED_ORIGINS.includes(origin) ? origin : SITE_URL
    const downloadUrl = `${linkBase}/api/resource-download?token=${encodeURIComponent(token)}`

    await sendEmail({
      from: FROM_ADDRESS,
      to: email,
      replyTo: TEAM_ADDRESS,
      subject: `Your copy of ${resource.title} – Hyve Dynamics`,
      html: emailLayout(
        escapeHtml(resource.title),
        `
          <p style="font-size: 15px; color: #212529; line-height: 1.6;">Hi ${escapeHtml(name)},</p>
          <p style="font-size: 15px; color: #212529; line-height: 1.6;">
            Thank you for your interest in Hyve Dynamics. Your copy of
            <strong>${escapeHtml(resource.title)}</strong> is ready to download.
          </p>
          <p style="margin: 28px 0; text-align: center;">
            <a href="${escapeHtml(downloadUrl)}" style="background: #1a1a2e; color: #ffffff; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-size: 15px;">
              Download document
            </a>
          </p>
          <p style="font-size: 13px; color: #6c757d; line-height: 1.6;">
            This link is personal to you and expires on ${formatDate(expiresAt)}.
            The document is confidential, so please do not forward it. If you have
            any questions, just reply to this email.
          </p>
        `
      ),
    })

    const details = [
      ...lead,
      ['Delivery', `Emailed link, expires ${formatDate(expiresAt)}`],
    ] satisfies Array<[string, string]>
    await Promise.all([
      sendEmail({
        from: FROM_ADDRESS,
        to: TEAM_ADDRESS,
        replyTo: email,
        subject: `Confidential document requested: ${resource.title} (${visitorType})`,
        html: emailLayout('Confidential Document Requested', detailsTable(details)),
      }).catch(error => {
        // The visitor already has their link; don't make them retry and get a second email.
        console.error('Failed to send team notification:', error)
      }),
      postToTeams(`Confidential document requested: ${resource.title}`, details),
    ])

    return res.status(200).json({ delivery: 'email' })
  } catch (error) {
    console.error('Failed to process resource request:', error)
    return res.status(500).json({ error: 'Failed to process request.' })
  }
}
