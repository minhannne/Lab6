import { Router } from 'express'
import multer from 'multer'

const router = Router()
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
})

const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const jpegHeader = Buffer.from([0xff, 0xd8, 0xff])

router.post(
  '/avatar',
  (req, res, next) => {
    const token = process.env.LAB_UPLOAD_TOKEN
    if (!token || req.get('Authorization') !== `Bearer ${token}`) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    next()
  },
  upload.single('avatar'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Avatar file is required' })
    }

    const { buffer, size } = req.file
    const isPng = buffer.subarray(0, 8).equals(pngHeader)
    const isJpeg = buffer.subarray(0, 3).equals(jpegHeader)
    const isWebp =
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'

    if (!isPng && !isJpeg && !isWebp) {
      return res.status(400).json({ error: 'Only JPEG, PNG and WebP are allowed' })
    }

    res.json({ status: 'accepted', bytes: size })
  },
)

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Avatar must be at most 5 MB' })
    }
    return res.status(400).json({ error: 'Invalid avatar upload' })
  }
  next(err)
})

export default router