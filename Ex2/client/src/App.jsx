import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import './App.css'

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxImageSize = 5 * 1024 * 1024

async function postJson(path, token, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(result?.error || `API trả lỗi HTTP ${response.status}`)
  }

  return result
}

function uploadToCloudinary(file, uploadUrl, fields, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', file)

    for (const [name, value] of Object.entries(fields)) {
      form.append(name, String(value))
    }

    const xhr = new XMLHttpRequest()

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response?.public_id) {
        onProgress(100)
        resolve(xhr.response)
        return
      }

      reject(new Error(xhr.response?.error?.message || `Upload lỗi HTTP ${xhr.status}`))
    }

    xhr.onerror = () => reject(new Error('Không kết nối được với Cloudinary.'))
    xhr.open('POST', uploadUrl)
    xhr.responseType = 'json'
    xhr.send(form)
  })
}

function ImageUpload({ user }) {
  const [progress, setProgress] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [post, setPost] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get('image')

    setError('')
    setStatus('')
    setProgress(null)

    if (!(file instanceof File) || !allowedTypes.has(file.type)) {
      setError('Chọn một ảnh JPEG, PNG hoặc WebP.')
      return
    }

    if (file.size < 1 || file.size > maxImageSize) {
      setError('Ảnh phải có dung lượng từ 1 byte đến 5 MB.')
      return
    }

    setBusy(true)

    try {
      setStatus('Đang xin chữ ký upload…')
      const token = await user.getIdToken()
      const { uploadUrl, fields } = await postJson('/api/v2/media/sign', token, {
        contentType: file.type,
        size: file.size,
      })

      setProgress(0)
      setStatus('Đang tải ảnh lên Cloudinary…')
      const image = await uploadToCloudinary(file, uploadUrl, fields, setProgress)

      setStatus('Đang lưu bài đăng…')
      const savedPost = await postJson('/api/v2/posts', await user.getIdToken(), {
        publicId: image.public_id,
        caption: data.get('caption'),
      })

      setPost(savedPost)
      setStatus('Đã lưu bài đăng vào MongoDB.')
      form.reset()
    } catch (err) {
      setStatus('')
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <label>
          Ảnh
          <input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            disabled={busy}
          />
        </label>

        <label>
          Caption
          <textarea name="caption" maxLength={500} rows={3} disabled={busy} />
        </label>

        <button disabled={busy}>{busy ? 'Đang xử lý…' : 'Đăng bài'}</button>
      </form>

      {progress !== null && (
        <div className="progress">
          <progress aria-label="Tiến độ upload" value={progress} max="100" />
          <span>{progress}%</span>
        </div>
      )}

      {status && <p role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {post && (
        <article>
          <img src={post.mediaUrl} alt="Ảnh vừa đăng" />
          {post.caption && <p>{post.caption}</p>}
          <small>Mã bài đăng {post._id}</small>
        </article>
      )}
    </>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signingIn, setSigningIn] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
  }, [])

  async function handleLogin(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    setSigningIn(true)

    try {
      await signInWithEmailAndPassword(auth, data.get('email').trim(), data.get('password'))
    } catch {
      setError('Đăng nhập thất bại. Kiểm tra email và mật khẩu demo.')
    } finally {
      setSigningIn(false)
    }
  }

  async function handleLogout() {
    setError('')
    try {
      await signOut(auth)
    } catch {
      setError('Không đăng xuất được. Thử lại.')
    }
  }

  return (
    <main className="page">
      <h1>Đăng bài kèm ảnh</h1>

      {loading ? (
        <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      ) : user ? (
        <>
          <div className="account">
            <span>{user.email}</span>
            <button type="button" className="secondary" onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
          <ImageUpload key={user.uid} user={user} />
        </>
      ) : (
        <form onSubmit={handleLogin}>
          <label>
            Email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Mật khẩu
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button disabled={signingIn}>
            {signingIn ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </form>
      )}

      {error && <p className="error" role="alert">{error}</p>}
    </main>
  )
}