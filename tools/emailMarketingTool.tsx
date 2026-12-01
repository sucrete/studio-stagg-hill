import {useCallback, useEffect, useState} from 'react'
import {Box, Button, Card, Flex, Spinner, Text} from '@sanity/ui'
import {EnvelopeIcon} from '@sanity/icons'
import type {Tool} from 'sanity'

// Proxy that holds the Campaign Monitor agency credentials and exchanges them for a
// fresh, single-use login link — see /Downloads/Courses/cm-session-proxy. Never call
// Campaign Monitor directly from here; that would mean putting the agency API key in
// browser code.
const PROXY_URL = 'https://cm-session-proxy.vercel.app/api/cm-session'
const CLIENT_KEY = 'stagghill'

function EmailMarketingTool() {
  const [sessionUrl, setSessionUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    let cancelled = false
    setSessionUrl(null)
    setError(null)

    fetch(`${PROXY_URL}?client=${CLIENT_KEY}`)
      .then(async (res) => {
        const body = await res.json().catch(() => null)
        if (!res.ok || !body?.sessionUrl) {
          throw new Error(body?.error || `Request failed (${res.status})`)
        }
        return body.sessionUrl as string
      })
      .then((url) => {
        if (!cancelled) setSessionUrl(url)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Something went wrong.')
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  if (error) {
    return (
      <Flex align="center" justify="center" style={{height: '100%'}}>
        <Card padding={4} radius={2} tone="critical" border>
          <Flex direction="column" align="center" gap={3}>
            <Text>Couldn&apos;t open Campaign Monitor: {error}</Text>
            <Button text="Try again" tone="critical" onClick={retry} />
          </Flex>
        </Card>
      </Flex>
    )
  }

  if (!sessionUrl) {
    return (
      <Flex align="center" justify="center" style={{height: '100%'}}>
        <Spinner muted />
      </Flex>
    )
  }

  return (
    <Box style={{height: '100%'}}>
      <iframe
        title="Campaign Monitor"
        src={sessionUrl}
        style={{width: '100%', height: '100%', border: 'none'}}
      />
    </Box>
  )
}

export const emailMarketingTool: Tool = {
  name: 'email-marketing',
  title: 'Email Marketing',
  icon: EnvelopeIcon,
  component: EmailMarketingTool,
}
