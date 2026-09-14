await logScope(1, 'Ensuring ServiceWorker Controller', async log => {

 if (!OfflineServer.registration) {

  log("Acquiring Registration.")

  const registration = await navigator.serviceWorker.getRegistration()

  define(OfflineServer, {
   registration: { value: registration },
  })

  if (!OfflineServer.registration.active)
   throw __error('Unexpected lack of existing service worker registration while installing offline server facet in client.')

  define(OfflineServer, {
   controller: { value: navigator.serviceWorker.controller }
  })

  if (config.debug) {
   navigator.serviceWorker.oncontrollerchange = () => {
    if (config.resetLocalState) {
     /* Reset to the landing hash on service worker update (useful during
        development that changes the part arrangement frequently. */
     location.assign(location.origin + _.scope)
    } else location.reload()
   }
  }

 }

 OfflineServer.registration.onupdatefound = event => {

  const target = OfflineServer.registration.installing || OfflineServer.registration.waiting

  if (config.debug)
   target.postMessage({ code: "activate" })
 }

 if (config.debug)
  addEventListener("focus", () => {
   log("Checking for ServiceWorker updates.")
   OfflineServer.registration.update().catch(registrationError => warn(registrationError))
  })
})