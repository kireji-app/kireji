const url = new URL(REQUEST_URL)
const devSuffix = "localhost:" + config.port
const routeHost = url.host.endsWith(devSuffix) ? url.host.slice(0, -1 - devSuffix.length) : url.host
const taskPart = lookup(routeHost)

if (!taskPart)
 throw __error(`Unsupported Host: ${routeHost}`)

const pathname = url.pathname
const decodedRID = RID.fromPath(pathname)

if (_.openTask?.host !== routeHost)
 _.openTask = taskPart

_.ensureRID(decodedRID)