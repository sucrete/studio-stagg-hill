import {Box, Button, Flex, Heading, KBD, Stack, Text} from '@sanity/ui'
import {LaunchIcon} from '@sanity/icons'

const rule: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid var(--card-border-color)',
  margin: 0,
  width: '100%',
}

// Informational panel rendered beneath a Layout Builder (used as a schema
// field's `components.field`, so it shows no input — just this content).
// `createEditPreviews(previewUrl)` returns a component pointed at that
// document's own preview page, so each singleton (Homepage, Member Page, ...)
// links to its own preview URL rather than sharing one hardcoded link.
export function createEditPreviews(previewUrl: string) {
  const displayUrl = previewUrl.replace(/^https?:\/\//, '')

  return function EditPreviews() {
    return (
      <Stack space={4} paddingTop={4}>
        <hr style={rule} />

        <Heading size={1} style={{paddingTop: '1rem'}}>
          Previewing Edits
        </Heading>

        <Text size={1} style={{paddingBottom: '1rem'}}>
          Navigate to{' '}
          <a href={previewUrl} target="_blank" rel="noreferrer">
            {displayUrl}
          </a>{' '}
          to preview your edits. Reload the preview page after any changes you make. They will
          only go live after you click "Publish".
        </Text>

        <hr style={rule} />

        <Heading size={1} style={{paddingTop: '1rem'}}>
          Reload Shortcuts
        </Heading>

        <Stack space={3}>
          <Flex align="center" gap={2}>
            <Text size={1}>PC:</Text>
            <KBD>Ctrl</KBD>
            <Text size={1}>+</Text>
            <KBD>R</KBD>
          </Flex>
          <Flex align="center" gap={2}>
            <Text size={1}>Mac:</Text>
            <KBD>Command</KBD>
            <Text size={1}>+</Text>
            <KBD>R</KBD>
          </Flex>
        </Stack>
      </Stack>
    )
  }
}
