// Used only by Vite's development middleware, never by the deployed middleware.
export function isLocalDevelopmentRequest(request,{development=false,remoteAddress,environment=process.env}={}) {
  if (!development || environment.NODE_ENV==='production' || environment.VERCEL) return false
  const hostname=new URL(request.url).hostname
  if (!['localhost','127.0.0.1','[::1]'].includes(hostname)) return false
  if (!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remoteAddress)) return false
  // A tunnel/reverse proxy must not turn an external request into local access.
  if (request.headers.has('forwarded') || request.headers.has('x-forwarded-host') || request.headers.has('x-forwarded-for')) return false
  return true
}
