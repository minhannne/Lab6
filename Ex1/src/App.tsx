import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { z } from 'zod'
import { auth } from './firebase'
import Feed from './Feed'
interface Credentials {
  email: string
  password: string
}

interface Registration extends Credentials {
  username: string
}

const credentialsSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.'),
  password: z.string().min(1, 'Bạn chưa nhập mật khẩu.'),
})

const registrationSchema = credentialsSchema.extend({
  username: z.string().trim().min(1, 'Bạn chưa nhập tên hiển thị.'),
  password: z.string().min(6, 'Mật khẩu cần ít nhất 6 ký tự.'),
})

type Mode = 'login' | 'register'

export default function App() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const titleId = useId()
  const usernameId = useId()
  const emailId = useId()
  const passwordId = useId()

  const [user, setUser] = useState<User | null>(null)
  const [loadingAuth, setLoadingAuth] = useState(true)
  const [mode, setMode] = useState<Mode>('login')
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoadingAuth(false)
    })
  }, [])

  function openDialog(nextMode: Mode) {
    setMode(nextMode)
    setFormError('')
    setNotice('')
    formRef.current?.reset()
    dialogRef.current?.showModal()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = new FormData(event.currentTarget)
    const input = {
      username: form.get('username'),
      email: form.get('email'),
      password: form.get('password'),
    }

    setFormError('')
    setPending(true)

    try {
      if (mode === 'register') {
        const data: Registration = registrationSchema.parse(input)
        const { user: newUser } = await createUserWithEmailAndPassword(
          auth,
          data.email,
          data.password,
        )

        try {
          await updateProfile(newUser, { displayName: data.username })
        } catch {
          setNotice('Tài khoản đã tạo, nhưng chưa lưu được tên hiển thị.')
        }
      } else {
        const data: Credentials = credentialsSchema.parse(input)
        await signInWithEmailAndPassword(auth, data.email, data.password)
      }

      dialogRef.current?.close()
    } catch (error) {
      if (error instanceof z.ZodError) {
        setFormError(error.issues[0]?.message ?? 'Kiểm tra lại thông tin đã nhập.')
      } else {
        setFormError(
          mode === 'register'
            ? 'Đăng ký thất bại. Hãy kiểm tra email hoặc thử email khác.'
            : 'Đăng nhập thất bại. Hãy kiểm tra email và mật khẩu.',
        )
      }
    } finally {
      setPending(false)
    }
  }

  async function handleSignOut() {
    setNotice('')
    try {
      await signOut(auth)
    } catch {
      setNotice('Chưa đăng xuất được. Bạn thử lại nhé.')
    }
  }

  return (
    <main>
      <h1>Lab 6 — Ex1</h1>
      {loadingAuth ? (
        <p role="status">Đang kiểm tra phiên đăng nhập…</p>
      ) : user ? (
        <>
          <p>Xin chào, {user.displayName || user.email}!</p>
          <button type="button" onClick={handleSignOut}>Đăng xuất</button>
          <Feed />
        </>
      ) : (
        <>
          <button type="button" onClick={() => openDialog('login')}>
            Đăng nhập
          </button>{' '}
          <button type="button" onClick={() => openDialog('register')}>
            Đăng ký
          </button>
        </>
      )}
      {notice && <p role="status">{notice}</p>}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onCancel={(event) => {
          if (pending) event.preventDefault()
        }}
      >
        <h2 id={titleId}>{mode === 'register' ? 'Đăng ký' : 'Đăng nhập'}</h2>
        <form ref={formRef} onSubmit={handleSubmit}>
          {mode === 'register' && (
            <p>
              <label htmlFor={usernameId}>Tên hiển thị</label><br />
              <input id={usernameId} name="username" autoComplete="nickname" required />
            </p>
          )}
          <p>
            <label htmlFor={emailId}>Email</label><br />
            <input id={emailId} name="email" type="email" autoComplete="username" required />
          </p>
          <p>
            <label htmlFor={passwordId}>Mật khẩu</label><br />
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              required
            />
          </p>
          {formError && <p role="alert">{formError}</p>}
          <button type="submit" disabled={pending}>
            {pending ? 'Đang xử lý…' : mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập'}
          </button>{' '}
          <button type="button" disabled={pending} onClick={() => dialogRef.current?.close()}>
            Hủy
          </button>
        </form>
      </dialog>
    </main>
  )
}