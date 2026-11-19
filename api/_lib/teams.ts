const TIMEOUT_MS = 5000

/** Teams renders markdown in card text, so strip the characters that could inject links or formatting. */
function plainText(value: string): string {
  return value.replace(/[[\]()*_`~<>#|\\]/g, ' ').trim()
}

/**
 * Posts a card with a list of facts to the Teams channel behind TEAMS_WEBHOOK_URL.
 * Never throws: Teams is a secondary record alongside the email notification.
 */
export async function postToTeams(title: string, facts: Array<[string, string]>): Promise<void> {
  const url = process.env.TEAMS_WEBHOOK_URL
  if (!url) return

  const card = {
    $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
    type: 'AdaptiveCard',
    version: '1.4',
    body: [
      { type: 'TextBlock', text: plainText(title), weight: 'Bolder', size: 'Medium', wrap: true },
      {
        type: 'FactSet',
        facts: facts.map(([label, value]) => ({
          title: plainText(label),
          value: plainText(value) || '-',
        })),
      },
    ],
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'message',
        attachments: [
          {
            contentType: 'application/vnd.microsoft.card.adaptive',
            contentUrl: null,
            content: card,
          },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(`Teams webhook returned ${response.status}: ${await response.text()}`)
    }
  } catch (error) {
    console.error('Failed to post to Teams:', error)
  }
}
