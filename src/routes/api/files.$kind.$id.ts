import { createFileRoute } from '@tanstack/react-router'
import { readSession } from '@/lib/session'
import { fileToBuffer, getStoredFile } from '@/server/db/repositories/files'

export const Route = createFileRoute('/api/files/$kind/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const file = await getStoredFile(params.id)
        if (!file) return new Response('No encontrado', { status: 404 })
        if (params.kind === 'private' || file.access === 'private') {
          const session = await readSession()
          if (!session || session.userId !== file.ownerId) {
            return new Response('No autorizado', { status: 401 })
          }
        }
        const body = fileToBuffer(file.bytes)
        return new Response(new Uint8Array(body), {
          headers: {
            'content-type': file.contentType || 'image/jpeg',
            'cache-control': 'private, max-age=3600',
          },
        })
      },
    },
  },
})
