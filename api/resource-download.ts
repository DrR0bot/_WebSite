import { Readable } from 'node:stream'
import type { ReadableStream as NodeReadableStream } from 'node:stream/web'

import { get } from '@vercel/blob'
import type { VercelRequest, VercelResponse } from '@vercel/node'

import { verifyDownloadToken } from './_lib/download-token.js'
import { FROM_ADDRESS, TEAM_ADDRESS, detailsTable, emailLayout, sendEmail } from './_lib/email.js'
import { getResource } from './_lib/resources.js'
import { postToTeams } from './_lib/teams.js'

function sendMessagePage(res: VercelResponse, status: number, heading: string, message: string) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.status(status).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${heading} – Hyve Dynamics</title>
  </head>
  <body style="font-family: Arial, sans-serif; background: #f8f9fa; color: #212529; display: flex; min-height: 100vh; align-items: center; justify-content: center; margin: 0;">
    <main style="max-width: 480px; padding: 32px; background: #ffffff; border: 1px solid #e9ecef; border-radius: 8px; text-align: center;">
      <h1 style="font-weight: 300; font-size: 24px; margin-top: 0;">${heading}</h1>
      <p style="line-height: 1.6;">${message}</p>
      <p style="margin-top: 24px;">
        <a href="/insights/resources" style="color: #0066cc;">Go to Resources</a>
      </p>
    </main>
  </body>
</html>`)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'private, no-store')

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = typeof req.query.token === 'string' ? req.query.token : ''

  let payload
  try {
    payload = verifyDownloadToken(token)
  } catch (error) {
    console.error('Download token verification unavailable:', error)
    return sendMessagePage(
      res,
      500,
      'Download unavailable',
      'Something went wrong on our side. Please try again later or email info@hyvedynamics.com.'
    )
  }

  if (!payload) {
    return sendMessagePage(
      res,
      410,
      'Link expired',
      'This download link has expired or is not valid. Please request the document again from our Resources page.'
    )
  }

  const resource = getResource(payload.rid)
  if (!resource || resource.access !== 'confidential') {
    return sendMessagePage(
      res,
      404,
      'Document not available',
      'This document is no longer available. Please visit our Resources page for the latest version.'
    )
  }

  try {
    const result = await get(resource.blobPathname, { access: 'private' })
    if (!result || result.statusCode !== 200) {
      console.error(`Blob not found for resource "${payload.rid}": ${resource.blobPathname}`)
      return sendMessagePage(
        res,
        404,
        'Document not available',
        'This document is temporarily unavailable. Please email info@hyvedynamics.com.'
      )
    }

    const details: Array<[string, string]> = [
      ['Email', payload.email],
      ['Document', resource.title],
    ]
    await Promise.all([
      sendEmail({
        from: FROM_ADDRESS,
        to: TEAM_ADDRESS,
        replyTo: payload.email,
        subject: `Confidential document opened: ${resource.title}`,
        html: emailLayout('Confidential Document Opened', detailsTable(details)),
      }).catch(error => console.error('Failed to send download notification:', error)),
      postToTeams(`Confidential document opened: ${resource.title}`, details),
    ])

    res.setHeader('Content-Type', result.blob.contentType)
    res.setHeader('Content-Length', String(result.blob.size))
    res.setHeader('Content-Disposition', `attachment; filename="${resource.fileName}"`)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.status(200)
    Readable.fromWeb(result.stream as NodeReadableStream<Uint8Array>).pipe(res)
  } catch (error) {
    console.error('Failed to serve confidential document:', error)
    return sendMessagePage(
      res,
      500,
      'Download unavailable',
      'Something went wrong on our side. Please try again later or email info@hyvedynamics.com.'
    )
  }
}
