import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import { z } from 'zod'
import Pusher from 'pusher-js'
const postSchema = z.object({
  _id: z.string(),
  text: z.string(),
  imageUrl: z.string().nullable(),
  createdAt: z.string(),
})

type Post = z.infer<typeof postSchema>

function mergePosts(current: Post[], incoming: Post[]) {
  const byId = new Map(current.map((post) => [post._id, post]))

  for (const post of incoming) {
    byId.set(post._id, post)
  }

  return Array.from(byId.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [pending, setPending] = useState(false)
  const textId = useId()
  const imageId = useId()

useEffect(() => {
  const controller = new AbortController()

  async function loadPosts() {
    try {
      const response = await fetch('/posts', { signal: controller.signal })
      if (!response.ok) throw new Error('Không tải được feed.')

      const initialPosts = z.array(postSchema).parse(await response.json())
      if (!controller.signal.aborted) {
        setPosts((current) => mergePosts(current, initialPosts))
        setLoadError('')
      }
    } catch {
      if (!controller.signal.aborted) {
        setLoadError('Không tải được feed. Kiểm tra backend cổng 3001.')
      }
    }
  }

  const key = import.meta.env.VITE_PUSHER_KEY
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER

  if (!key || !cluster) {
    void loadPosts()
    return () => controller.abort()
  }

  const pusher = new Pusher(key, { cluster, forceTLS: true })
  const channel = pusher.subscribe('posts')

  const initialLoadTimer = window.setTimeout(() => {
    void loadPosts()
  }, 3000)

  channel.bind('pusher:subscription_succeeded', () => {
    window.clearTimeout(initialLoadTimer)
    void loadPosts()
  })

  channel.bind('post-created', (payload: unknown) => {
    const result = postSchema.safeParse(payload)
    if (result.success) {
      setPosts((current) => mergePosts(current, [result.data]))
    }
  })

  return () => {
    window.clearTimeout(initialLoadTimer)
    controller.abort()
    channel.unbind_all()
    pusher.unsubscribe('posts')
    pusher.disconnect()
  }
}, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const data = new FormData(form)
    const image = data.get('image')
    if (image instanceof File && image.name === '') {
      data.delete('image')
    }

    setSubmitError('')
    setPending(true)

    try {
      const response = await fetch('/posts', {
        method: 'POST',
        body: data,
      })
      const result: unknown = await response.json()

      if (!response.ok) {
        const failure = z.object({ error: z.string() }).safeParse(result)
        setSubmitError(failure.success ? failure.data.error : 'Đăng bài thất bại.')
        return
      }

      const post = postSchema.parse(result)
      setPosts((current) => mergePosts(current, [post]))
      form.reset()
    } catch {
      setSubmitError('Không gửi được bài. Kiểm tra backend rồi thử lại.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section>
      <h2>Bảng tin</h2>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor={textId}>Nội dung</label><br />
          <textarea id={textId} name="text" maxLength={1000} rows={3} />
        </p>
        <p>
          <label htmlFor={imageId}>Ảnh đính kèm</label><br />
          <input
            id={imageId}
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
          />
        </p>
        {submitError && <p role="alert">{submitError}</p>}
        <button type="submit" disabled={pending}>
          {pending ? 'Đang đăng…' : 'Đăng bài'}
        </button>
      </form>

      {loadError && <p role="alert">{loadError}</p>}
      {posts.map((post) => (
        <article key={post._id}>
          {post.text && <p>{post.text}</p>}
          {post.imageUrl && (
            <img src={post.imageUrl} alt="Ảnh đính kèm bài viết" width={240} />
          )}
        </article>
      ))}
    </section>
  )
}