// Logging utilities.
function log(verbosity, ...data) {
 logAny(verbosity, data, "log")
}
function warn(...data) {
 logAny(0, data, "warn")
}
function debug(...data) {
 logAny(0, data, "debug")
}
function error(...data) {
 logAny(0, data, "error")
}
function logAny(verbosity, data, method) {
 if (["error", "warn"].includes(method) || (config.debug || environment.startsWith("node-")) && verbosity <= config.verbosity)
  console[method](...(environment === "offline-server" ? ["offline-server:", ...data] : data))

 if (logAny.isCallingBack) {
  if (!logAny.suppressLoopWarning)
   console.warn(`Logging event listener triggered itself. Listener callback ignored.`)
  return
 }

 logAny.callbacks?.forEach(callback => {
  logAny.isCallingBack = true
  logAny.suppressLoopWarning = logAny.suppressionMap.get(callback)
  callback(verbosity, data, method)
  logAny.suppressLoopWarning = undefined
  logAny.isCallingBack = false
 })
}
function logScope(verbosity, label, callback) {
 logAny(verbosity, [label], "groupCollapsed")
 const output = callback?.((...data) => logAny(verbosity, data, "log"))
 logAny(verbosity, [], "groupEnd")
 return output
}
function logAttach(callback, suppressLoopWarning) {
 if (typeof callback !== "function")
  throw new TypeError(`Log Attach Error: callback must be of type function (got ${typeof callback}).`)
 logAny.callbacks ??= new Set()
 logAny.callbacks.add(callback)
 logAny.suppressionMap ??= new Map()
 logAny.suppressionMap.set(callback, suppressLoopWarning)
}
function logDetach(callback) {
 logAny.callbacks?.delete(callback)
 logAny.suppressionMap?.delete(callback)
}
function logEntropy(verbosity, ...parts) {

 if (verbosity > config.verbosity)
  return

 const table = {}
 const maxPartPath = 44

 for (let i = 0; i < parts.length; i++) {

  /** @type {IPartAny} */
  const part = parts[i]

  if (!part.isInstance)
   continue


  const shortName = part.path.length > maxPartPath ? (() => {
   const halfLength = Math.trunc(maxPartPath / 2)
   const leftHalf = part.path.slice(0, halfLength - 2)
   const rightHalf = part.path.slice(-halfLength - 1)
   return leftHalf + "..." + rightHalf
  })() : part.path
  table[shortName] = {
   "ch": RID.toCharms(part.cardinality),
   "Cardinality": part.cardinality >= 1_000_000_000_000_000n ? RID.toScientific(part.cardinality) : part.cardinality
  }
 }

 logAny(verbosity, [table], "table")
}
function logServerScope(col1, col2, col3, callback) {
 return logScope(0, `\n${("" + col1).padEnd(22, " ")} ${(environment.startsWith("node") ? Math.trunc(process.memoryUsage().rss / 1024 / 1024) + " MiB" : "--").padEnd(8, " ")} ${("" + col2).padStart(24, " ")} ${col3}`, log => callback((col1, col2, col3) => log(`${("" + col1).padEnd(20, " ")} ${(environment.startsWith("node") ? Math.trunc(process.memoryUsage().rss / 1024 / 1024) + " MiB" : "--").padEnd(8, " ")} ${("" + col2).padStart(24, " ")} ${col3}`)))
}
const logColor = {
 dim: "\x1b[2m",
 bold: "\x1b[1m",
 reset: "\x1b[0m",
 value: "\x1b[38;2;79;193;255m",
 action: "\x1b[38;2;153;122;0m",
 keyword: "\x1b[38;2;197;134;192m",
 accessor: "\x1b[38;2;156;220;254m",
}

// String utilities.
function serialize(value) {
 // TODO: use AST to improve support for functions.

 if (value === null)
  return "null"

 if (typeof value === "bigint")
  return value.toString() + "n"

 if (typeof value === "function") {
  const source = Function.prototype.toString.call(value).trim()
  if (!/^function(?:\s|\()/.test(source))
   throw new TypeError("Unsupported function expression.")
  return source
 }

 if (value === undefined)
  return undefined

 if (typeof value !== "object")
  return JSON.stringify(value)

 if (Array.isArray(value))
  return `[${value.map(serialize).join(",")}]`

 if (value.isClone)
  return undefined

 return `{${Reflect.ownKeys(value).map(propertyKey => {

  const descriptor = Reflect.getOwnPropertyDescriptor(value, propertyKey)

  if (!descriptor.enumerable)
   return undefined

  if (typeof propertyKey === "symbol")
   throw new TypeError("Symbol keys are not yet supported.")

  const safeKey = sanitizePropertyKey(propertyKey)

  if (descriptor.get || descriptor.set)
   return ["get", "set"].map(type => {
    if (!descriptor[type]) return undefined
    const source = Function.prototype.toString.call(descriptor[type]).trim()
    const match = source.match(/^[gs]et(?:\s+.+?)?\s*\(/)
    if (!match) {
     if (source.startsWith("value("))
      return `${type} ${safeKey}${source.slice(5)}`
     throw new TypeError("Unsupported accessor.")
    }
    return `${type} ${safeKey}${source.slice(match[0].length - 1)}`
   })

  if (descriptor.value === undefined)
   return undefined

  if (typeof descriptor.value === "function") {
   const source = Function.prototype.toString.call(descriptor.value).trim()
   const match = source.match(/^(?:async )?([\w$]+|"(?:[^"]|\\")*")\s*\(/)
   if (!match || source.startsWith("function(") || source.startsWith("function ") || source.startsWith("async function ") || source.startsWith("async function(")) {
    error({ source })
    throw new TypeError("Unsupported method.")
   }
   return `${safeKey}${source.slice(source.indexOf("("))}`;
  }

  return `${safeKey}:${serialize(descriptor.value)}`
 }).flat().filter(value => value !== undefined).join(",")}}`
}
function wordWrap(text, width = 72, indent = 0) {
 return text.split(/\s+/).reduce((lines, word) => {
  const last = lines[lines.length - 1]
  if (!last || (last + " " + word).length > width - (lines.length === 1 ? indent : 0)) lines.push((last ? "".padStart(indent) : "") + word)
  else lines[lines.length - 1] += " " + word
  return lines
 }, []).join("\n");
}
function sanitizePropertyKey(propertyKey) {
 try {
  const a = BigInt(Math.trunc(Math.random() * 100_000))
  const b = Function(`const $${propertyKey} = { $${propertyKey}: ${a}n }; return $${propertyKey}.$${propertyKey}`)()
  if (a !== b) throw propertyKey
  return propertyKey
 } catch {
  return JSON.stringify(propertyKey)
 }
}
function kebabCaseToCamelCase(words, delimiter = "-") {
 // TODO: implement underscore marker for dash-separated number.
 return (typeof words === "string" ? words.split(delimiter) : words).map((word, i) => (i ? word[0].toUpperCase() + word.slice(1) : word)).join("")
}
function camelCaseToKebabCase(camelCase) {
 // TODO: implement underscore marker for dash-separated number.
 const caseGroups = [...camelCase.match(/[A-Z0-9]+|[a-z]+/g)]
 const mergedGroups = caseGroups.reduce((merged, group, index) => {
  const lowercase = group.toLowerCase()
  if (lowercase === group && index) {
   const previousGroup = merged.pop()
   if (previousGroup.length === 1) merged.push(previousGroup + lowercase)
   else merged.push(previousGroup.slice(0, -1), previousGroup.slice(-1) + lowercase)
  } else merged.push(lowercase)
  return merged
 }, [])
 return mergedGroups.join("-")
}
function titleCaseToCamelCase(title) {
 const clusters = [...title.matchAll(/[A-Z0-9]+|[a-z]+/g)]
 const wordToLowercase = clusters.shift().toString()
 const lowercasedWord = [...wordToLowercase.toLowerCase()]
 const letterToRetain = clusters.length !== 0 ? lowercasedWord.pop() : ""
 return lowercasedWord.join("") + letterToRetain + clusters.join("")
}
function kebabCaseToTitleCase(words, delimiter = "-") {
 return (typeof words === "string" ? words.split(delimiter) : words).map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
}
function actionKeyToAccessorKey(actionKey) {
 if (typeof actionKey === "string" && ["get", "set"].some(method => actionKey.startsWith(method)))
  return actionKey[3] === " " ? actionKey.slice(4) : titleCaseToCamelCase(actionKey.slice(3))
 throw new TypeError(`can't convert ${JSON.stringify(actionKey)} to accessor key`)
}
function accessorKeyToActionKey(accessorKey, modifier) {
 return sanitizePropertyKey(accessorKey) === accessorKey ? kebabCaseToCamelCase([modifier, accessorKey]) : `${modifier} ${accessorKey}`
}

// Host utilities.
function lookup(host) {

 if (!validateHost(host))
  throw new TypeError(`Host Lookup Error: invalid host ${host}`)

 return partsByHost[host] ??= host.split(".").reduceRight((part, subdomain, index, domains) => {

  if (!part[subdomain] || typeof part[subdomain] !== "object")
   throw new ReferenceError(`Host Lookup Error: "${[...domains].slice(index + 1).join(".")}." has no subdomain "${subdomain}".`)

  return part[subdomain]
 }, _)
}
function resolveHost(unresolvedHost, resolvedBase, returnJoined = true) {

 if (!validateHost(unresolvedHost, true))
  throw new Error(`Host Resolution Error: invalid host ${unresolvedHost}.`)

 if (!validateHost(resolvedBase))
  throw new Error(`Host Resolution Error: invalid base ${resolvedBase}.`)

 const trailingDotCount = unresolvedHost.match(/\.*$/)[0].length
 const hostDomains = unresolvedHost === "" ? [] : unresolvedHost.split(".")
 const baseDomains = resolvedBase === "" ? [] : resolvedBase.split(".")
 const resolvedDomains = []

 switch (trailingDotCount) {

  case 0: {
   if (unresolvedHost.endsWith("~")) {
    if (hostDomains.length > 1)
     resolvedDomains.push(...hostDomains.slice(0, -1))
    resolvedDomains.push("abstract", "parts")
   } else resolvedDomains.push(...hostDomains, ...baseDomains)
   break
  }

  case 1: {
   resolvedDomains.push(...hostDomains.slice(0, -1))
   break
  }

  default: {
   const traversalDepth = trailingDotCount - 1

   if (baseDomains.length < traversalDepth)
    throw new ReferenceError(`Host Resolution Error: can't traverse above the ecosystem root (host "${unresolvedHost}", base "${resolvedBase}.").`)

   if (unresolvedHost.length !== trailingDotCount) {

    if (baseDomains.length === traversalDepth)
     warn(`Host Resolution Warning: redundant traversal ("${unresolvedHost}" is the same as "${unresolvedHost.slice(0, -traversalDepth)}").`)

    resolvedDomains.push(...hostDomains.slice(0, -trailingDotCount))
   }

   resolvedDomains.push(...baseDomains.slice(traversalDepth))
  }
 }

 return returnJoined ? resolvedDomains.join(".") : resolvedDomains
}
function validateHost(host, unresolved = false) {
 if (typeof host === "string") {
  const subdomainRegExp = `[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?`
  const domain = `${subdomainRegExp}(?:\\.${subdomainRegExp})*`
  const regExp = new RegExp(unresolved ? `^(?:~|\\.+|${domain}(?:\\.*|\\.~))?$` : `^(?:${domain})?$`)
  return regExp.test(host)
 }
 return false
}
const partsByHost = {}
const allComponents = []

// Object utilities.
function omit(object, propertyKey) {
 const { [propertyKey]: _, ...rest } = object
 return rest
}
function define(part, descriptorMap, suppressSpecialKeyErrors = false) {
 let currentResolvingKey = undefined
 const defineKeys = Reflect.ownKeys(descriptorMap)
 const hasOneKey = defineKeys.length === 1
 for (const propertyKey of defineKeys) {
  if (!suppressSpecialKeyErrors && !hasOneKey) {
   if (typeof propertyKey === 'symbol')
    throw new TypeError(`can't define property '${String(propertyKey)}' because symbol keys must be defined by themselves`)
   if (String(Number(propertyKey)) === String(propertyKey) && Number(propertyKey) >= 0 && Number(propertyKey) < 2 ** 32 - 1)
    throw new TypeError(`can't define property '${propertyKey}' because numeric keys must be defined by themselves`)
  }
  if (typeof descriptorMap[propertyKey] !== "object")
   throw new TypeError(`define function expects object-valued properties in description map (got ${typeof descriptorMap[propertyKey]} for property '${propertyKey}')`)
  const oldDescriptor = Reflect.getOwnPropertyDescriptor(part, propertyKey)
  if (oldDescriptor && !oldDescriptor.configurable)
   throw new TypeError(`can't redefine non-configurable property '${propertyKey}'`)
 }
 for (const propertyKey of Reflect.ownKeys(descriptorMap)) {
  const propertyDescriptor = Object.defineProperties({}, Object.getOwnPropertyDescriptors(descriptorMap[propertyKey]))
  if (typeof propertyDescriptor !== "object") throw new TypeError(`property definition for '${propertyKey}' must be an object, not a primitive value (got ${typeof propertyDescriptor}).`)
  if ("resolve" in propertyDescriptor) {
   currentResolvingKey = propertyKey
   if ("get" in propertyDescriptor || "set" in propertyDescriptor || "value" in propertyDescriptor)
    throw new Error(`property definition for '${propertyKey}' cannot contain both 'resolve' and '${"get" in propertyDescriptor ? "get" : "set" in propertyDescriptor ? "set" : "value"}' properties`)
   if (typeof propertyDescriptor.resolve !== "function")
    throw new TypeError(`resolve property for '${propertyKey}' must be a function (got ${typeof propertyDescriptor})`)
   propertyDescriptor.value = propertyDescriptor.resolve.call(part, propertyDescriptor)
   delete propertyDescriptor.resolve
  }
  propertyDescriptor.configurable ??= false
  propertyDescriptor.enumerable ??= false
  try { Object.defineProperty(part, propertyKey, propertyDescriptor) }
  catch (e) { throw new Error(`can't define property "${propertyKey}"\n${e}`, { cause: e }) }
 }
 return part
}
function consume(object, propertyKey) {
 const result = object[propertyKey]
 delete object[propertyKey]
 return result
}

// Reflection utilities.
function __base(p, i, ...a) {
 const c = allComponents[i]
 if (typeof c.base?.value !== "function")
  throw __error(p, i, `call to __base() failed. No base function found.`)
 return c.base.value.call(p, ...a)
}
function __error(p, i, msg, cause) {
 const c = allComponents[i]
 const e = new Error(`${msg}\n\tat ${p.host}/${c.name}${c[".."] && c[".."].value !== p ? `\n\tfrom ${c[".."].value.host}/${c.name}` : ""}\n\nNative Stack:`, { cause })
 e.name = c.name
 return e
}
function __recurse(p, i, ...args) {
 return allComponents[i].value.call(p, ...args)
}