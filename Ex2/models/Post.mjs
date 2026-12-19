import mongoose from 'mongoose'

const postSchema = new mongoose.Schema(
  {
    authorUid: { type: String, required: true, trim: true },
    mediaUrl: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, default: '', maxlength: 500 },
  },
  {
    strict: 'throw',
    timestamps: true,
  },
)

postSchema.index({ authorUid: 1, createdAt: -1 })

export default mongoose.model('Post', postSchema)