import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import Post from './models/Post.mjs'
import { createImageUpload, getUploadedImage } from './services/cloudinary.mjs'
import avatarRouter from './routes/avatar.mjs'
import { requireFirebaseAuth } from './middleware/requireFirebaseAuth.mjs'

const app = express()
const port = 3000
const mongoUri = process.env.MONGODB_URI
const maxImageSize = 5 * 1024 * 1024

const signUploadSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().min(1).max(maxImageSize),
})
if (!mongoUri) {
  throw new Error('Missing MONGODB_URI in .env')
}

app.use(express.json())
app.use('/api/v2/media', avatarRouter)

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/v2/media/sign', requireFirebaseAuth, (req, res) => {
  const result = signUploadSchema.safeParse(req.body)

  if (!result.success) {
    return res.status(400).json({
      error: 'Expected a JPEG, PNG or WebP image between 1 byte and 5 MB',
    })
  }

  res.json(createImageUpload())
})

app.post('/api/v2/posts', requireFirebaseAuth, async (req, res) => {
  const { publicId, caption = '' } = req.body ?? {}

  if (
    typeof publicId !== 'string' ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(publicId) ||
    typeof caption !== 'string' ||
    caption.length > 500
  ) {
    return res.status(400).json({ error: 'Invalid publicId or caption' })
  }

  const image = await getUploadedImage(publicId)

  if (image.bytes > maxImageSize || !['png', 'jpg', 'jpeg', 'webp'].includes(image.format)) {
    return res.status(400).json({ error: 'Invalid image format or size' })
  }

  const post = await Post.create({
    authorUid: req.user.uid,
    mediaUrl: image.secure_url,
    caption,
  })

  res.status(201).json(post)
})

await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
await Post.init()
console.log(`MongoDB ready: ${mongoose.connection.name}`)

app.listen(port, '127.0.0.1', () => {
  console.log(`Server running at http://127.0.0.1:${port}`)
})