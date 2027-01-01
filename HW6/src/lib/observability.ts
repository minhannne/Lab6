import * as Sentry from '@sentry/react'

export function initializeObservability() {
  const dsn = import.meta.env.VITE_SENTRY_DSN

  if (!dsn) return

  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn(?:\/|$)/],
  })
}
