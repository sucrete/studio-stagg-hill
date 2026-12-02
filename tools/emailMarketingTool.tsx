import {useCallback, useEffect, useState} from 'react'
import {Box, Button, Card, Flex, Spinner, Text} from '@sanity/ui'
import {EnvelopeIcon} from '@sanity/icons'
import {useClient, type Tool} from 'sanity'

// Proxy that holds the Campaign Monitor credentials and exchanges them for a fresh,
// single-use login link — see /Downloads/Courses/cm-session-proxy. Never call Campaign
// Monitor directly from here; that would mean putting its API key in browser code.
// The proxy itself checks (via Sanity) that the caller actually has an allowed role on
// this project before it will talk to Campaign Monitor — this tool just forwards the
// logged-in user's own token, it does no gating of its own.
const DEFAULT_PROXY_URL = 'https://cm-session-proxy.vercel.app/api/cm-session'
const PROXY_URL = process.env.SANITY_STUDIO_CM_PROXY_URL || DEFAULT_PROXY_URL

type ToolError = {
  // 'no-token' / '403' are terminal — retrying with the same session won't help.
  kind: 'no-token' | '403' | 'retryable'
  message: string
}

function EmailMarketingTool() {
  const client = useClient({apiVersion: '2024-01-01'})
  const [sessionUrl, setSessionUrl] = useState<string | null>(null)
  const [error, setError] = useState<ToolError | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    let cancelled = false
    setSessionUrl(null)
    setError(null)

    const {token, projectId} = client.config()

    if (!token) {
      setError({kind: 'no-token', message: 'Please log out and log back in, then try again.'})
      return
    }

    fetch(`${PROXY_URL}?projectId=${encodeURIComponent(projectId || '')}`, {
      headers: {Authorization: `Bearer ${token}`},
    })
      .then(async (res) => {
        if (res.status === 401) {
          throw {
            kind: 'no-token',
            message: 'Your session has expired. Please log out and log back in.',
          } satisfies ToolError
        }
        if (res.status === 403) {
          throw {
            kind: '403',
            message: "You don't have permission to access Email Marketing.",
          } satisfies ToolError
        }
        const body = await res.json().catch(() => null)
        if (!res.ok || !body?.sessionUrl) {
          throw {
            kind: 'retryable',
            message: body?.error || `Request failed (${res.status})`,
          } satisfies ToolError
        }
        return body.sessionUrl as string
      })
      .then((url) => {
        if (!cancelled) setSessionUrl(url)
      })
      .catch((err: ToolError | Error) => {
        if (cancelled) return
        setError('kind' in err ? err : {kind: 'retryable', message: err.message || 'Something went wrong.'})
      })

    return () => {
      cancelled = true
    }
  }, [attempt, client])

  if (error) {
    return (
      <Flex align="center" justify="center" style={{height: '100%'}}>
        <Card padding={4} radius={2} tone="critical" border>
          <Flex direction="column" align="center" gap={3}>
            <Text>{error.message}</Text>
            {error.kind === 'retryable' && <Button text="Try again" tone="critical" onClick={retry} />}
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
