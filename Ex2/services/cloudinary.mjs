import { randomUUID } from 'node:crypto'
import { v2 as cloudinary } from 'cloudinary'

const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error('Thiếu cấu hình Cloudinary trong .env')
}

export function createImageUpload() {
  const signedFields = {
    timestamp: Math.floor(Date.now() / 1000),
    public_id: randomUUID(),
    overwrite: false,
  }

  const signature = cloudinary.utils.api_sign_request(signedFields, apiSecret)

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: {
      ...signedFields,
      api_key: apiKey,
      signature,
    },
  }
}
cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
})

export async function getUploadedImage(publicId) {
  return cloudinary.api.resource(publicId, {
    resource_type: 'image',
    type: 'upload',
  })
}