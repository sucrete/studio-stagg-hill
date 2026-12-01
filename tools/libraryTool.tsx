import {useCallback, useEffect, useRef, useState} from 'react'
import {Box, Button, Card, Flex, Grid, Heading, Spinner, Text, useToast} from '@sanity/ui'
import {
  UploadIcon,
  CopyIcon,
  TrashIcon,
  FolderIcon,
  DocumentIcon,
  DocumentPdfIcon,
  DocumentWordIcon,
  DocumentSheetIcon,
  DocumentZipIcon,
  CheckmarkCircleIcon,
  ErrorOutlineIcon,
} from '@sanity/icons'
import {useClient, type Tool} from 'sanity'
import {useRouter} from 'sanity/router'

const API_VERSION = '2024-01-01'

type LibraryDoc = {
  _id: string
  title?: string
  url?: string
  assetId?: string
  originalFilename?: string
  mimeType?: string
  extension?: string
  size?: number
}

type UploadStatus = {
  id: string
  name: string
  status: 'uploading' | 'done' | 'error'
}

function fileIcon(extension?: string) {
  switch ((extension || '').toLowerCase()) {
    case 'pdf':
      return DocumentPdfIcon
    case 'doc':
    case 'docx':
      return DocumentWordIcon
    case 'xls':
    case 'xlsx':
    case 'csv':
      return DocumentSheetIcon
    case 'zip':
      return DocumentZipIcon
    default:
      return DocumentIcon
  }
}

function formatSize(bytes?: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const QUERY = `*[_type == "libraryFile"] | order(_createdAt desc){
  _id,
  title,
  "url": file.asset->url,
  "assetId": file.asset->_id,
  "originalFilename": file.asset->originalFilename,
  "mimeType": file.asset->mimeType,
  "extension": file.asset->extension,
  "size": file.asset->size
}`

function LibraryTool() {
  const client = useClient({apiVersion: API_VERSION})
  const router = useRouter()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [files, setFiles] = useState<LibraryDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [dragActive, setDragActive] = useState(false)
  const [uploads, setUploads] = useState<UploadStatus[]>([])

  const fetchFiles = useCallback(() => {
    setLoading(true)
    return client.fetch<LibraryDoc[]>(QUERY).then((result) => {
      setFiles(result)
      setLoading(false)
    })
  }, [client])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return
      const incoming = Array.from(fileList)

      const batch: UploadStatus[] = incoming.map((file, i) => ({
        id: `${Date.now()}-${i}-${file.name}`,
        name: file.name,
        status: 'uploading',
      }))
      setUploads((prev) => [...prev, ...batch])

      await Promise.allSettled(
        incoming.map(async (file, i) => {
          const uploadId = batch[i].id
          try {
            const asset = await client.assets.upload('file', file, {filename: file.name})
            await client.create({
              _type: 'libraryFile',
              file: {_type: 'file', asset: {_type: 'reference', _ref: asset._id}},
            })
            setUploads((prev) =>
              prev.map((u) => (u.id === uploadId ? {...u, status: 'done'} : u)),
            )
          } catch (error) {
            console.error('Library upload failed:', error)
            setUploads((prev) =>
              prev.map((u) => (u.id === uploadId ? {...u, status: 'error'} : u)),
            )
            toast.push({status: 'error', title: `Failed to upload ${file.name}`})
          }
        }),
      )

      fetchFiles()
    },
    [client, fetchFiles, toast],
  )

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setDragActive(false)
      handleFiles(event.dataTransfer.files)
    },
    [handleFiles],
  )

  const handleOpen = useCallback(
    (id: string) => {
      router.navigateIntent('edit', {id, type: 'libraryFile'})
    },
    [router],
  )

  const handleCopyLink = useCallback(
    (event: React.MouseEvent, url?: string) => {
      event.stopPropagation()
      if (!url) return
      navigator.clipboard
        .writeText(url)
        .then(() => toast.push({status: 'success', title: 'Link copied'}))
        .catch(() => toast.push({status: 'error', title: 'Could not copy link'}))
    },
    [toast],
  )

  const handleDelete = useCallback(
    async (event: React.MouseEvent, id: string, assetId?: string) => {
      event.stopPropagation()
      if (!window.confirm('Delete this file? This cannot be undone.')) return
      try {
        await client.delete(id)
        if (assetId) {
          // Best-effort cleanup of the underlying stored file — each library
          // item owns exactly one asset, so nothing else should reference it.
          await client.delete(assetId).catch((err) => {
            console.warn('Could not delete underlying file asset:', err)
          })
        }
        toast.push({status: 'success', title: 'File deleted'})
        fetchFiles()
      } catch (error) {
        console.error('Delete failed:', error)
        toast.push({status: 'error', title: 'Could not delete file'})
      }
    },
    [client, fetchFiles, toast],
  )

  return (
    <Box padding={4}>
      <Flex align="center" justify="space-between" marginBottom={4}>
        <Heading size={2}>Library</Heading>
      </Flex>

      <Card
        padding={4}
        radius={2}
        border
        tone={dragActive ? 'primary' : 'transparent'}
        style={{
          borderStyle: 'dashed',
          cursor: 'pointer',
          textAlign: 'center',
          marginBottom: 24,
        }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <Flex align="center" justify="center" gap={2}>
          <UploadIcon />
          <Text>Drag files here, or click to choose files</Text>
        </Flex>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </Card>

      {uploads.length > 0 && (
        <Card padding={3} radius={2} tone="transparent" border marginBottom={4}>
          <Box style={{display: 'flex', flexDirection: 'column', gap: 8}}>
            {uploads.map((u) => (
              <Flex key={u.id} align="center" gap={2}>
                {u.status === 'uploading' && <Spinner muted />}
                {u.status === 'done' && <CheckmarkCircleIcon style={{color: 'green'}} />}
                {u.status === 'error' && <ErrorOutlineIcon style={{color: 'red'}} />}
                <Text size={1}>{u.name}</Text>
              </Flex>
            ))}
          </Box>
        </Card>
      )}

      {loading ? (
        <Flex align="center" justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : files.length === 0 ? (
        <Card padding={4} radius={2} tone="transparent" border>
          <Text muted>No files yet. Drag some in above to add the first ones.</Text>
        </Card>
      ) : (
        <Grid columns={[1, 2, 3, 4]} gap={3}>
          {files.map((f) => {
            const isImage = (f.mimeType || '').startsWith('image/')
            const Icon = fileIcon(f.extension)
            return (
              <Card
                key={f._id}
                padding={0}
                radius={2}
                shadow={1}
                style={{cursor: 'pointer', overflow: 'hidden'}}
                onClick={() => handleOpen(f._id)}
              >
                <Box style={{aspectRatio: '16 / 9', background: '#f3f3f1', position: 'relative'}}>
                  {isImage && f.url ? (
                    <img
                      src={f.url}
                      alt={f.title || f.originalFilename || 'File preview'}
                      style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
                    />
                  ) : (
                    <Flex align="center" justify="center" style={{height: '100%'}}>
                      <Icon style={{fontSize: 40, opacity: 0.6}} />
                    </Flex>
                  )}
                </Box>
                <Flex padding={3} align="center" justify="space-between" gap={2}>
                  <Box style={{overflow: 'hidden'}}>
                    <Text weight="semibold" size={1} textOverflow="ellipsis">
                      {f.title || f.originalFilename || 'Untitled file'}
                    </Text>
                    <Text size={0} muted style={{marginTop: 4}}>
                      {[f.extension?.toUpperCase(), formatSize(f.size)].filter(Boolean).join(' · ') ||
                        ' '}
                    </Text>
                  </Box>
                  <Flex gap={1}>
                    <Button
                      icon={CopyIcon}
                      mode="bleed"
                      tone="default"
                      title="Copy file link"
                      onClick={(e) => handleCopyLink(e, f.url)}
                    />
                    <Button
                      icon={TrashIcon}
                      mode="bleed"
                      tone="critical"
                      title="Delete file"
                      onClick={(e) => handleDelete(e, f._id, f.assetId)}
                    />
                  </Flex>
                </Flex>
              </Card>
            )
          })}
        </Grid>
      )}
    </Box>
  )
}

export const libraryTool: Tool = {
  name: 'library',
  title: 'Library',
  icon: FolderIcon,
  component: LibraryTool,
}
