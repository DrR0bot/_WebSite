import { Resend, type CreateEmailOptions } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export const FROM_ADDRESS = 'Hyve Dynamics <noreply@hyvedynamics.com>'
export const TEAM_ADDRESS = 'info@hyvedynamics.com'

/** Resend reports API failures in the response instead of throwing. */
export async function sendEmail(options: CreateEmailOptions): Promise<void> {
  const { error } = await resend.emails.send(options)
  if (error) throw new Error(`Resend ${error.name}: ${error.message}`)
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Wraps already-escaped body HTML in the branded email shell. */
export function emailLayout(heading: string, bodyHtml: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1a1a2e; color: #ffffff; padding: 24px; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 300;">${heading}</h1>
      </div>
      <div style="padding: 24px; background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 0 0 8px 8px;">
        ${bodyHtml}
      </div>
    </div>
  `
}

/** Renders plain-text label/value rows; values are escaped here. */
export function detailsTable(rows: Array<[string, string]>): string {
  const cells = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #e9ecef; font-weight: 600; color: #495057; width: 140px; vertical-align: top;">${escapeHtml(label)}</td>
          <td style="padding: 12px 0; border-bottom: 1px solid #e9ecef; color: #212529;">${escapeHtml(value) || '&mdash;'}</td>
        </tr>`
    )
    .join('')
  return `<table style="width: 100%; border-collapse: collapse;">${cells}</table>`
}
