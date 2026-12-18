import { randomUUID } from 'node:crypto'
import express from 'express'
import multer from 'multer'
import Pusher from 'pusher'

const app = express()
const posts = []
const images = new Map()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, fields: 1, fieldSize: 4096 },
})

const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env
const pusher = PUSHER_APP_ID && PUSHER_KEY && PUSHER_SECRET && PUSHER_CLUSTER
  ? new Pusher({
      appId: PUSHER_APP_ID,
      key: PUSHER_KEY,
      secret: PUSHER_SECRET,
      cluster: PUSHER_CLUSTER,
      useTLS: true,
    })
  : null

app.get('/posts', (_req, res) => {
  res.json(posts)
})

app.get('/posts/:id/image', (req, res) => {
  const image = images.get(req.params.id)
  if (!image) {
    return res.sendStatus(404)
  }

  res.set('X-Content-Type-Options', 'nosniff')
  res.type(image.mimetype).send(image.buffer)
})

app.post('/posts', upload.single('image'), (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
  const image = req.file

  if (text.length > 1000 || (!text && !image)) {
    return res.status(400).json({ error: 'Nhập nội dung tối đa 1000 ký tự hoặc chọn ảnh.' })
  }

  if (image && !['image/jpeg', 'image/png', 'image/webp'].includes(image.mimetype)) {
    return res.status(400).json({ error: 'Ảnh phải có định dạng JPEG, PNG hoặc WebP.' })
  }

  const id = randomUUID()
  const post = {
    _id: id,
    text,
    imageUrl: image ? `/posts/${id}/image` : null,
    createdAt: new Date().toISOString(),
  }

  if (image) images.set(id, image)
  posts.unshift(post)

  if (pusher) {
    pusher.trigger('posts', 'post-created', post).catch((error) => {
      console.error('Không gửi được sự kiện Pusher:', error.message)
    })
  }

  res.status(201).json(post)
})

app.use((error, _req, res, next) => {
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE'
    return res.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? 'Ảnh vượt quá 4 MB.' : 'Dữ liệu bài đăng không hợp lệ.',
    })
  }

  next(error)
})

app.listen(3001, '127.0.0.1', () => {
  console.log('API đang chạy tại http://127.0.0.1:3001/posts')
})