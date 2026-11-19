import type { VercelRequest, VercelResponse } from '@vercel/node'

import { TEAM_ADDRESS, detailsTable, emailLayout, escapeHtml, sendEmail } from './_lib/email.js'

const ALLOWED_ORIGINS = [
  'https://hyvedynamics.com',
  'https://www.hyvedynamics.com',
  'https://hyvedynamics.co.uk',
  'http://localhost:5173',
]

function getCorsHeaders(origin: string | undefined) {
  const allowedOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const cors = getCorsHeaders(req.headers.origin as string)
  Object.entries(cors).forEach(([key, value]) => res.setHeader(key, value))

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { name, email, message } = req.body || {}

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Valid name is required (min 2 characters)' })
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    return res.status(400).json({ error: 'Valid email is required' })
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return res.status(400).json({ error: 'Message is required (min 10 characters)' })
  }

  try {
    await sendEmail({
      from: 'Hyve Dynamics Website <noreply@hyvedynamics.com>',
      to: TEAM_ADDRESS,
      replyTo: email.trim(),
      subject: `Demo Request from ${name.trim()}`,
      html: emailLayout(
        'New Demo Request',
        `
          ${detailsTable([
            ['Name', name.trim()],
            ['Email', email.trim()],
          ])}
          <div style="margin-top: 20px;">
            <h3 style="color: #495057; font-size: 14px; font-weight: 600; margin-bottom: 8px;">Message</h3>
            <div style="background: #ffffff; padding: 16px; border-radius: 6px; border: 1px solid #e9ecef; color: #212529; line-height: 1.6;">
              ${escapeHtml(message.trim()).replace(/\n/g, '<br>')}
            </div>
          </div>
          <p style="margin-top: 24px; font-size: 12px; color: #6c757d;">
            Submitted via hyvedynamics.com contact form
          </p>
        `
      ),
    })

    return res.status(200).json({ success: true })
  } catch (error) {
    console.error('Failed to send email:', error)
    return res.status(500).json({ error: 'Failed to send email. Please try again.' })
  }
}
