import {useCallback, useEffect, useState} from 'react'
import {Badge, Box, Button, Card, Flex, Grid, Heading, Spinner, Text} from '@sanity/ui'
import {AddIcon, VideoIcon} from '@sanity/icons'
import {useClient, type Tool} from 'sanity'
import {useRouter} from 'sanity/router'

const API_VERSION = '2024-01-01'

type VideoDoc = {
  _id: string
  title?: string
  playbackId?: string
  status?: string
}

function VideosTool() {
  const client = useClient({apiVersion: API_VERSION})
  const router = useRouter()
  const [videos, setVideos] = useState<VideoDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    client
      .fetch<VideoDoc[]>(
        `*[_type == "video"] | order(_createdAt desc){
          _id,
          title,
          "playbackId": video.asset->playbackId,
          "status": video.asset->status
        }`,
      )
      .then((result) => {
        if (!cancelled) {
          setVideos(result)
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [client])

  const handleCreate = useCallback(() => {
    router.navigateIntent('create', {type: 'video'})
  }, [router])

  const handleOpen = useCallback(
    (id: string) => {
      router.navigateIntent('edit', {id, type: 'video'})
    },
    [router],
  )

  return (
    <Box padding={4}>
      <Flex align="center" justify="space-between" marginBottom={4}>
        <Heading size={2}>Videos</Heading>
        <Button icon={AddIcon} text="Upload video" tone="primary" onClick={handleCreate} />
      </Flex>

      {loading ? (
        <Flex align="center" justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : videos.length === 0 ? (
        <Card padding={4} radius={2} tone="transparent" border>
          <Text muted>No videos yet. Click &ldquo;Upload video&rdquo; to add the first one.</Text>
        </Card>
      ) : (
        <Grid columns={[1, 2, 3, 4]} gap={3}>
          {videos.map((v) => (
            <Card
              key={v._id}
              padding={0}
              radius={2}
              shadow={1}
              style={{cursor: 'pointer', overflow: 'hidden'}}
              onClick={() => handleOpen(v._id)}
            >
              <Box style={{aspectRatio: '16 / 9', background: '#111', position: 'relative'}}>
                {v.playbackId ? (
                  <img
                    src={`https://image.mux.com/${v.playbackId}/thumbnail.jpg?width=480&fit_mode=smartcrop`}
                    alt={v.title || 'Video thumbnail'}
                    style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
                  />
                ) : (
                  <Flex align="center" justify="center" style={{height: '100%'}}>
                    <Badge tone="caution">{v.status || 'Processing'}</Badge>
                  </Flex>
                )}
              </Box>
              <Box padding={3}>
                <Text weight="semibold" size={1}>
                  {v.title || 'Untitled video'}
                </Text>
              </Box>
            </Card>
          ))}
        </Grid>
      )}
    </Box>
  )
}

export const videosTool: Tool = {
  name: 'videos',
  title: 'Videos',
  icon: VideoIcon,
  component: VideosTool,
}
