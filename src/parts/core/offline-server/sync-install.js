globalThis.onfetch = event => logServerScope(
 new Date().toLocaleString(),
 "offline-server-self",
 event.request.url,
 log => {
  let status, head, body, logMessage
  const { host, pathname, searchParams } = new URL(event.request.url)

  try {
   respond: {

    if (searchParams.get("from")) {
     status = 999
     logMessage = "Updating Version"
     break respond
    }

    if (pathname === '/-v') {
     status = 999
     logMessage = "Serving Version"
     break respond
    }

    if (pathname === `${_.scope}`) {
     status = 301
     head = { 'Location': `${_.scope}${_.landingHash}/` }
     logMessage = "Normalizing URL"
     break respond
    }

    const [, , filename] = pathname.split("/")
    const isArtifact = filename === "artifact.js"
    _.setRoute((isArtifact || filename === undefined) ? `https://${host}${_.scope}${_.landingHash}/` : `https://${host}${pathname}`)
    status = isArtifact ? 200 : _.openTask.status
    head = {
     "content-type": `text/${isArtifact ? "javascript" : "html"};charset=UTF-8`,
     "expires": "Sun, 20 Jul 1969 20:17:00 UTC",
    }
    body = _[isArtifact ? "artifact" : "part.html"]
    logMessage = isArtifact ? "Serving Artifact" : "Serving Snapshot"
   }
  } catch (respondError) {
   try {
    const payload = Abstract.error.generateErrorResponse("" + respondError, host)

    status = payload.status
    head = {
     "content-type": "text/html;charset=UTF-8",
     "expires": "Sun, 20 Jul 1969 20:17:00 UTC",
    }
    body = payload.body
    logMessage = payload.logMessage
   } catch (metaError) {
    error(metaError)
    event.respondWith(Promise.reject(metaError))
   }
  } finally {
   log(logMessage, status, { 200: `✓`, get 302() { return `↪ ${head.Location}` }, get 302() { return `↪ ${head.Location}` }, 304: "♻", 400: "✕", 404: "?", 999: `↪`, 500: "!", 503: `#`, }[status])

   if (status === 999) {
    // Let the server field the request.
    return
   }

   // Let the offline server field the request.
   event.respondWith(new Response(body, {
    status,
    headers: head
   }))
  }
 })

globalThis.onactivate = () => globalThis.clients.claim()
globalThis.onmessage = ({ data: { code, payload }, source }) => {
 switch (code) {

  case "claim":
   globalThis.clients.claim()
   break

  case "activate":
   globalThis.skipWaiting()
   break

  default:
   error('Unsupported Offline Server Message: ' + code)
 }
}
