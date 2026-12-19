import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const firebaseApp = initializeApp({ credential: applicationDefault() })
const auth = getAuth(firebaseApp)

export async function requireFirebaseAuth(req, res, next) {
  const authorization = req.get('Authorization') ?? ''
  const match = /^Bearer\s+(\S+)$/i.exec(authorization)

  if (!match) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    req.user = await auth.verifyIdToken(match[1])
  } catch {
    return res.status(401).json({ error: 'Invalid Firebase ID token' })
  }

  next()
}