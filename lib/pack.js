function exit(c, m) {
 m && console.log(`\n${c ? "error: " : ""}${m}\n`)
 process.exit(c)
}

const
 Path = require('path'),
 cmd = process.argv[2],
 args = process.argv.slice(3),
 packagePath = __dirname,
 kirejiVersion = require(Path.join(packagePath, "package.json")).version

if (cmd === "--version" || cmd === "-v") {
 if (args.length) exit(1, `unknown argument ${args[0]}`)
 exit(0, `kireji ${kirejiVersion}`)
}

const /**@type {ConfigSchema}*/configSchema = require(Path.join(packagePath, "schema.kireji.json"))

if (!cmd || cmd === "--help" || cmd === "-h") {
 if (args.length) exit(1, `unknown argument ${args[0]}`)
 exit(0, `${logColor.dim}kireji${logColor.reset}${logColor.keyword} [options]${logColor.reset}       Displays information about the kireji framework.
 ${logColor.keyword}--help${logColor.reset} ${logColor.dim}or${logColor.reset} ${logColor.keyword}-h${logColor.reset}${logColor.dim}..........${logColor.reset}Displays this page.
 ${logColor.keyword}--version${logColor.reset} ${logColor.dim}or${logColor.reset} ${logColor.keyword}-v${logColor.reset}${logColor.dim}.......${logColor.reset}Shows the current kireji version.\n\n
${logColor.dim}kireji${logColor.reset} init${logColor.keyword} [options]${logColor.reset}  Initializes an empty project.
 ${logColor.keyword}--example${logColor.reset}${logColor.dim}.............${logColor.reset}Initializes a project with example content.\n\n
${logColor.dim}kireji${logColor.reset} build ${logColor.keyword}[options]${logColor.reset} Builds a project artifact.
${Object.entries(configSchema.properties).map(([schemaKey, { description }]) => ` ${logColor.keyword}--${(camelCaseToKebabCase(schemaKey) + logColor.reset + logColor.dim).padEnd(28, ".")}${logColor.reset}${wordWrap(description, 79, 23)}`).join("\n")}`)
}

const
 FS = require('fs'),
 /**@type {(path:string)=>[string,IKirejiConfig,string[]]}*/
 seekProject = (path, _) => { do try { return [path, require(path + "/kireji.json"), FS.readdirSync(path + "/src")] } catch { } while ((path = Path.dirname(_ = path)) != _) return ["", {}, []] },
 [projectPath, projectConfig] = seekProject(process.cwd())

if (cmd === "init") {
 const createExample = args[0] === "--example" && !!args.shift()
 if (args.length) exit(1, `unknown argument ${args[0]}`)
 if (projectPath) exit(1, `can't initialize - already in an initialized kireji project`)
 exit(1, createExample ? "example content not available yet" : "init not implemented yet")
}

if (cmd !== "build") exit(1, `"${cmd}" is not a kireji command. see 'kireji --help'`)
if (!projectPath) exit(1, `not a kireji project (or any of the parent directories)`)

const configTypedocLines = [
 "// This file is generated automatically from schema.kireji.json at build time.",
 "declare interface IKirejiConfig {"
], buildConfigLines = [
 "}",
 "declare interface IKirejiBuildConfig {"
]

for (const schemaKey in configSchema.properties) {
 const schema = configSchema.properties[schemaKey]
 schema.terminalKey = camelCaseToKebabCase(schemaKey)
 const lineArray = schema.buildOnly ? buildConfigLines : configTypedocLines
 lineArray.push(` /** ${schema.description} */`)
 lineArray.push(` readonly ${schemaKey}: ${schema.type === "integer" ? "number" : schema.type === "array" ? "string[]" : schema.oneOf ? schema.oneOf.map(option => `"${option.const}"`).join(" | ") : schema.type}`)
}

configTypedocLines.push("}")
FS.writeFileSync(Path.join(packagePath, "type.d.ts"), configTypedocLines.join("\n"))

function consumeArgs(args, projectConfig, validateHost) {
 const terminalConfig = (() => {
  const options = {}
  for (const { terminalKey } of Object.values(configSchema.properties))
   options[terminalKey] = { type: "string" }
  try { return require("util").parseArgs({ options, args }).values }
  catch (e) {
   exit(1, {
    get UNEXPECTED_POSITIONAL() { return `unexpected argument '${e.message.split("'")[1]}'` },
    get INVALID_OPTION_VALUE() { return `option '${e.message.split("'")[1]}' missing value` },
    get UNKNOWN_OPTION() { return `unknown option '${e.message.split("'")[1]}'` }
   }[e.code.slice(15)] ?? e)
  }
 })()

 const config = {}
 const buildConfig = {}

 for (const schemaKey in configSchema.properties) {
  const schema = configSchema.properties[schemaKey]
  const defaultValue = schema.default ?? null

  // Validate the schema itself.
  const schemaErrorString = `schema.kireji.json property '${schemaKey}'`
  if (!schema.description) exit(1, `${schemaErrorString} is missing a description`)
  if (!schema.type) exit(1, `${schemaErrorString} is missing a type`)
  if (!configSchema.required.includes(schemaKey) && defaultValue === null) exit(1, `${schemaErrorString} is missing a default value`)
  if (!["string", "boolean", "number", "integer", "array"].includes(schema.type)) exit(1, `${schemaErrorString} has unexpected type '${JSON.stringify(schema.type)}'`)
  if ("oneOf" in schema && schema.type !== "string") exit(1, `${schemaErrorString} is an unsupported non-string enum`)
  else if (schema.type === "array" && schema.items?.type !== "string") exit(1, `${schemaErrorString} is an unsupported non-string array`)

  // Select the final config value.
  const projectValue = projectConfig[schemaKey] ?? null
  delete projectConfig[schemaKey]
  const terminalValue = (v => v ? {
   number() { return parseFloat("" + v) },
   integer() { return +v },
   string() { return v },
   array() { return v.split(",") },
   boolean() { return v === "true" ? true : v === "false" ? false : Infinity }
  }[schema.type]() : null
  )(terminalConfig[schema.terminalKey])
  const finalValue = terminalValue ?? projectValue ?? defaultValue

  // Validate the final config value.
  if (terminalValue === null && projectValue === null) {
   if (configSchema.required.includes(schemaKey)) exit(1, `can't find required '${schemaKey}' in kireji.json or '--${schema.terminalKey}' in command arguments`)
   defaultValueKeys.add(schemaKey)
  } else if (!configSchema.required.includes(schemaKey) && typeof finalValue !== typeof schema.default) {
   // Only the project config can contain a user type error.
   exit(1, `'${schemaKey}' in kireji.json has type ${typeof finalValue} (expected ${typeof schema.default})`)
  }
  const errorString = terminalValue === finalValue ? `option '--${schema.terminalKey} <value>'` : projectValue === finalValue ? `kireji.json property '${schemaKey}'` : schemaErrorString
  const validatorMap = {
   number() { if (typeof finalValue !== "number" || isNaN(finalValue)) exit(1, `${errorString} expects a number value`) },
   integer() { if (typeof finalValue !== "number" || !Number.isInteger(finalValue)) exit(1, `${errorString} expects an integer value`) },
   string() {
    if (schemaKey.endsWith("Host") && !validateHost(finalValue)) exit(1, `${errorString} value is not a valid host name`)
    if (schema.oneOf && !schema.oneOf.some(option => finalValue === option.const)) exit(1, `${errorString} doesn't support value '${finalValue}'\nvalid options: [ ${schema.oneOf.map(s => s.const).join(" | ")} ]`)
   },
   array() {
    if (!Array.isArray(finalValue) || finalValue.length < schema.minItems) exit(1, `${errorString} must be an array of ${schema.minItems} or more strings`)
    if (schemaKey.endsWith("Hosts")) finalValue.forEach(host => { if (!validateHost(host)) exit(1, `${errorString} array element '${host}' is not a valid host name`) })
   },
   boolean() { if (!!finalValue !== finalValue) exit(1, `${errorString} expects true or false`) }
  }
  validatorMap[schema.type]()

  if (schema.buildOnly) {
   buildConfig[schemaKey] = finalValue
   delete configSchema.properties[schemaKey]
  } else config[schemaKey] = finalValue
 }

 // Disallow config keys that aren't in the schema.
 for (const unknownKey in projectConfig)
  exit(1, `unsupported property '${unknownKey}' in kireji.json`)

 return { config, buildConfig }
}

const
 ChildProcess = require("child_process"),
 git = (...a) => { try { return ChildProcess.execFileSync("git", a, { encoding: "utf8", stdio: "pipe" }).toString().trim() } catch { return null } },
 echo = (script, path) => { sourceQueue.push({ literal: path ? undefined : script, script: path ? script : undefined, path }) },
 stats = { part: 0, data: 0, get: 0, set: 0, static: 0, action: 0 },
 environment = "node-cli",
 sourceQueue = [],
 ownershipMap = new Map(),
 /**@type {IEcosystem}*/_ = {
  branch: git("rev-parse", "--abbrev-ref", "HEAD"),
  gitSHA: git("rev-parse", "HEAD"),
  modified: Date.now(),
  subdomain: Path.basename(projectPath),
  kirejiVersion,
  ownershipData: null,
  jsonExtensions: ["json", "gltf"],
  reservedManifestKeys: ["name", "abstract", "order", "prototype"],
 },
 defaultValueKeys = new Set(),
 reservedPartKeys = ["manifest", "subdomain", "host", "partIndex", "domains", "subparts", "subdomains", "inheritors", "isInstance", "isClone", "components", "component", "prototype"],
 canonicalComponentPathList = [],
 /**@type {{config:IKirejiConfig,buildConfig:IKirejiBuildConfig}}*/
 { config, buildConfig } = consumeArgs(args, projectConfig, validateHost)

log(1, "\n" + (_.welcomeMessage = `
     ▌ ▘     ▘▘ ${_.subdomain}
 k = ▙▘▌▛▘█▌ ▌▌ ${_.branch}
     ▛▖▌▌ ▙▖ ▌▌ ${_.ETag = `"${config.version}.${_.gitSHA.slice(0, 7)}${(Math.random() + "").slice(1, 9)}"`}
            ▙▌  `.slice(1)) + environment)

logScope(2, "\nEnumerating components...", () => {

 const virtualPartRoots = {}

 function getComponentData(item) {
  const component = { isBinary: false }
  const itemName = item.name
  function createComponentName(itemName) {
   if (!itemName.includes(".") && itemName.includes("-")) {
    const words = itemName.split("-")
    // First word becomes last word.
    words.push(words.shift())
    return kebabCaseToCamelCase(words)
   }
   return itemName
  }
  if (item.isDirectory()) {
   component.catalogueKey = component.name = itemName
   component.kind = "part"
  } else if (itemName.endsWith(".js")) {
   if (itemName.endsWith("_get.js") || itemName.endsWith("_set.js")) {
    component.isAccessor = true
    component.kind = itemName.slice(-6, -3)
    component.catalogueKey = createComponentName(itemName.slice(0, -7))
    component.name = accessorKeyToActionKey(component.catalogueKey, component.kind)
   } else if (itemName.endsWith("_static.js")) {
    component.isStatic = true
    component.kind = "static"
    component.catalogueKey = createComponentName(itemName.slice(0, -10))
    component.name = "*" + component.catalogueKey
   } else {
    component.catalogueKey = component.name = createComponentName(itemName.slice(0, -3))
    component.kind = "action"
    if (component.catalogueKey.endsWith("Async"))
     component.modifier = "async"
   }
  } else {
   component.catalogueKey = component.name = createComponentName(itemName)
   component.kind = "data"
   component.isBinary = itemName.endsWith(".png") || itemName.endsWith(".gif") || itemName.endsWith(".bin")
  }
  component.safeKey = sanitizePropertyKey(component.catalogueKey)
  return component
 }

 function enumerateRecursive(host) {
  if (host in partsByHost) return partsByHost[host]
  const part = partsByHost[host] = (host === "" ? _ : {})
  const domains = host === "" ? [] : host.split(".")
  const currentDomain = domains.length ? domains[0] : null

  if (domains.length && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(currentDomain))
   exit(1, `Part subdomain "${currentDomain}" is invalid. Only lowercase letters, numbers and dashes are allowed and the part subdomain cannot begin or end with a dash (${host})`)
  if (currentDomain && currentDomain.length >= 63)
   exit(1, `Part subdomain would be ${currentDomain.length} characters long, exceeding the maximum length of 63(${host}).`)
  if (host.length > 253)
   exit(1, `Part host would be ${host.length} characters long, exceeding the maximum host domain name length of 253(${host}).`)

  const componentCatalogue = {}
  const frameworkComponents = {}
  const projectComponents = {}
  let manifest
  let isClone = true
  function catalogueComponents(path, isProjectOwned) {
   if (FS.existsSync(path)) {
    isClone = false
    for (const item of FS.readdirSync(path, { withFileTypes: true })) {

     const itemName = item.name
     const itemPath = Path.join(item.parentPath, itemName)
     const component = { itemName, path: itemPath, isProjectOwned }

     if (itemName === "part.json") manifest = require(itemPath)

     if (itemName.startsWith(".") || itemName === "Icon" || itemName.endsWith(".ts") || !(item.isDirectory() || item.isFile()) || (itemName === "part.json" && Object.keys(manifest).length === 0))
      continue

     Object.assign(component, getComponentData(item))
     const catalogueKey = component.catalogueKey

     for (const reservedKey of [...reservedPartKeys, ...(host === "" ? Object.keys(_) : [])])
      if (reservedKey === catalogueKey) exit(1, `Item ${itemPath} resolved to property key '${catalogueKey}'. This property key is reserved by the framework.`)

     // Manage cross-ownership accessor pairing.
     const ownerComponents = isProjectOwned ? projectComponents : frameworkComponents
     if (catalogueKey in componentCatalogue) {
      if (isProjectOwned && !(catalogueKey in projectComponents)) {
       const frameworkComponent = frameworkComponents[catalogueKey]
       projectComponents[catalogueKey] = component
       if (component.isAccessor && frameworkComponent.isAccessor) {
        if (frameworkComponent.kind === component.kind) {
         component.partner = frameworkComponent.partner
         if (!component.partner || component.partner.isProjectOwned)
          delete frameworkComponents[catalogueKey]
         componentCatalogue[catalogueKey] = component
        } else {
         frameworkComponent.partner = component
        }
       } else {
        delete frameworkComponents[catalogueKey]
        componentCatalogue[catalogueKey] = component
       }
      } else {
       const errorPrefix = isProjectOwned ? "" : "Internal Error: "
       const existing = ownerComponents[catalogueKey]
       if (existing.isAccessor && component.isAccessor) {
        if (existing.kind === component.kind || (existing.partner && existing.partner.isProjectOwned === isProjectOwned))
         exit(1, `${errorPrefix}duplicate ${component.kind} accessor "${catalogueKey}". Paths:\n - ${component.path}\n - ${existing.path}`)
        existing.partner = component
        if (isProjectOwned) {
         componentCatalogue[catalogueKey] = existing
         delete frameworkComponents[catalogueKey]
        }
       } else exit(1, `${errorPrefix}clashing component property key "${catalogueKey}". Paths:\n - ${component.path}\n - ${existing.path}`)
      }
     } else {
      componentCatalogue[catalogueKey] = component
      ownerComponents[catalogueKey] = component
     }
    }
   }
  }

  catalogueComponents(Path.join(packagePath, "src", ...([...domains].reverse())), false)
  catalogueComponents(Path.join(projectPath, "src", ...([...domains].reverse())), true)

  if (host === "") {
   for (const buildTimeKey in _) {
    componentCatalogue[buildTimeKey] = { catalogueKey: buildTimeKey, name: buildTimeKey, kind: "data", isProjectOwned: !defaultValueKeys.has(buildTimeKey), isBinary: false }
   }
  }

  const components = {}
  const subdomainComponents = []
  const nonSubdomainComponents = []
  for (const component of Object.values(componentCatalogue).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))) {
   components[component.name] = component
   if (component.kind === "part") {
    subdomainComponents.push(component)
    ownershipMap.set([component.itemName, ...domains].join("."), component.isProjectOwned)
   } else {
    nonSubdomainComponents.push(component)
    ownershipMap.set(host + "/" + component.name, component.isProjectOwned)
    if (component.partner) {
     components[component.partner.name] = component.partner
     nonSubdomainComponents.push(component.partner)
     ownershipMap.set(host + "/" + component.partner.name, component.partner.isProjectOwned)
    }
   }
  }

  define(part, {
   host: {
    value: host
   },
   manifest: {
    resolve() {
     manifest ??= {}
     manifest.name ??= null
     manifest.order ??= null
     manifest.actions ??= {}
     manifest.abstract ??= null
     manifest.prototype ??= null
     manifest.reservedKeys ??= []
     return manifest
    }
   },
   subdomains: {
    value: subdomainComponents.map(component => component.itemName)
   },
   prototype: {
    resolve() {
     if (host === "part.abstract.parts")
      return null

     if (host in virtualPartRoots) {
      for (const inheritedProperty of ["abstract", "prototype"])
       if (manifest[inheritedProperty] !== null)
        exit(1, `The '${inheritedProperty}' property should not be defined in part.json for parts when they inherit from the children of their parent's prototype (found on ${host} which is an inherited child part of ${virtualPartRoots[host].host})`)
      manifest.prototype = virtualPartRoots[host].host + "."
     }

     const prototype = enumerateRecursive(resolveHost(manifest.prototype ?? "part.~", host))

     if (!prototype.manifest.abstract && prototype.isInstance)
      exit(1, `parts can't extend from concrete instances (${host} tried to extend ${prototype.host}).`)

     for (const prototypeSubdomain of prototype.subdomains) {
      const resultHost = [prototypeSubdomain, ...domains].join(".")
      const exists = part.subdomains.includes(prototypeSubdomain)
      virtualPartRoots[resultHost] = prototype[prototypeSubdomain]
      if (!exists) part.subdomains.push(prototypeSubdomain)
     }

     // Inherit manifest properties from prototype.
     Object.setPrototypeOf(manifest, prototype.manifest)
     Object.setPrototypeOf(manifest.actions, prototype.manifest.actions)
     manifest.reservedKeys = [...manifest.reservedKeys, ...prototype.manifest.reservedKeys]

     return prototype
    }
   },
   components: {
    value: components
   },
   subdomain: {
    value: host === "" ? _.subdomain : currentDomain
   },
   isClone: {
    value: isClone
   },
   isInstance: {
    get() { return !this.manifest.abstract && (this[".."]?.isInstance || this === _) }
   }
  })

  for (const reservedKey of manifest.reservedKeys)
   if (reservedKey in componentCatalogue || reservedKey in components) exit(1, `Item ${(componentCatalogue[reservedKey] ?? components[reservedKey]).path} resolved to component property key '${reservedKey}'. This property key is reserved for this type of part.`)

  for (const componentName of Object.keys(components).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
   const component = components[componentName]
   if (component.kind === "part") {
    part[componentName] = enumerateRecursive([componentName, ...domains].join("."))
    const camelCaseAlias = kebabCaseToCamelCase(componentName)
    if (camelCaseAlias !== componentName && (camelCaseAlias in components || camelCaseAlias in componentCatalogue))
     exit(1, `computed subpart ${part[componentName].host} has a camelCase alias '${camelCaseAlias}' which conflicts with another component ${(componentCatalogue[camelCaseAlias] ?? components[camelCaseAlias]).path} (on ${host})`)
   }
   if (!isClone) {
    stats[component.kind]++
    component.index = canonicalComponentPathList.length
    if (component.kind === "part") {
     define(part[componentName], { componentIndex: { value: canonicalComponentPathList.length } })
     canonicalComponentPathList.push([componentName, ...domains].join("."))
    } else {
     canonicalComponentPathList.push(host + "/" + componentName)
     if (component.kind === "action" || component.isAccessor)
      component.argList = manifest.actions[component.itemName.slice(0, -3)] ?? []
     else if (component.kind === "static" && manifest.actions[component.itemName.slice(0, -3)])
      exit(1, `static component '${componentName}' cannot have arguments and shouldn't be listed in the manifest actions (on ${host})`)
    }
   }
  }

  return part
 }

 enumerateRecursive("")
 ownershipMap.set("", true)
 stats.part++
 define(_, { componentIndex: { value: canonicalComponentPathList.length } })
 canonicalComponentPathList.push("")
 _.ownershipData = BigInt("0b" + canonicalComponentPathList.map(path => {
  if (typeof ownershipMap.get(path) !== "boolean") throw `can't find ownership data for ${path}`
  return +ownershipMap.get(path)
 }).join("")).toString(16)
 log(1, `\nCatalogued ${stats.part + stats.data + stats.get + stats.set + stats.static + stats.action} components.`)
})

logScope(2, "Serializing ecosystem...", () => {

 // Begin constructing the output artifact.
 echo(`@start-bootstrap@// ${_.ETag}
const configSchema = ${serialize(configSchema)}
const projectConfig = ${serialize(config)}
${exit}
${consumeArgs}
function ƒ() {\n`)
 const scopePath = Path.join(packagePath, "lib", "scope.js")
 echo(FS.readFileSync(scopePath, "utf-8"), scopePath)
 echo(`@start-ecosystem@
// Ecosystem.
const _ = {`)

 log(2, `
${logColor.dim}${logColor.bold}  index | description
--------+-------------------------------------------${logColor.reset}`)

 const
  /**@type {(js:string,ci:number)=>string}*/
  inject = (js, ci) => (js = js.replaceAll(/(?<=^|[^."'`\w$])__component\b/g, `allComponents[${ci}]`), reflectRegExp.test(js) || reflectFnRegExp.test(js) ? `const ${reflectMark}=this;\n` + js.replaceAll(reflectFnRegExp, `$1${reflectMark},${ci},`).replaceAll(reflectRegExp, reflectMark) : js),
  reflectMark = `ƒt`,
  reflectRegExp = /(?<=^|[^."'`\w$]|\.\.\.)(this[A-Z])\w*/g,
  reflectFnRegExp = /(?<=^|[^."'`\w$]|\.\.\.)(__(?:base|recurse|error)\()/g

 function serializeRecursive(part, indent = "") {
  if (part !== _) echo(`@start-part@${indent}${sanitizePropertyKey(part.subdomain)}:{`)
  log(2, `${logColor.dim}${(part.componentIndex + "").padStart(7)} | ${indent}${ownershipMap.get(part.host) ? logColor.reset : ""}${logColor.bold}${part.subdomain} ${logColor.reset}`)
  for (const componentName in part.components) {
   const component = part.components[componentName]
   if (component.kind === "part") {
    if (!part[component.itemName].isClone)
     serializeRecursive(part[component.itemName], indent + " ")
   } else if (component.isAccessor) {
    const script = inject(FS.readFileSync(component.path, "utf-8"), component.index)
    try { new Function(...component.argList, script) }
    catch (e) { exit(1, `error in file ${component.path} \n${e} `) }
    echo(`@start-accessor-action@${indent} ${sanitizePropertyKey(componentName)}(${component.argList}) {`)
    echo(script, component.path)
    echo(`@close-accessor-action@${indent} },`)
    log(2, `${logColor.dim}${(component.index + "").padStart(7)} | ${indent} ${component.isProjectOwned ? logColor.reset : ""}${logColor.keyword}${component.kind}${logColor.accessor} ${component.catalogueKey}${logColor.reset}`)
   } else if (component.kind === "static") {
    const script = inject(FS.readFileSync(component.path, "utf-8"), component.index)
    try { new Function(script) }
    catch (e) { exit(1, `error in file ${component.path} \n${e} `) }
    echo(`@start-static-action@${indent} "${componentName}"() {`)
    echo(script, component.path)
    echo(`@close-static-action@${indent} },`)
    log(2, `${logColor.dim}${(component.index + "").padStart(7)} | ${indent} ${component.isProjectOwned ? logColor.reset : ""}${logColor.keyword}static ${logColor.value}${componentName}${logColor.reset}`)
   } else if (component.kind === "action") {
    const script = inject(FS.readFileSync(component.path, "utf-8"), component.index)
    try { new (component.modifier === "async" ? Object.getPrototypeOf(async function () { }).constructor : Function)(...component.argList, script) }
    catch (e) { exit(1, `error in file ${component.path} \n${e} `) }
    echo(`@start-action@${indent} ${component.modifier ? component.modifier + " " : ""}${component.safeKey}(${component.argList}) {`)
    echo(script, component.path)
    echo(`@close-action@${indent} },`)
    log(2, `${logColor.dim}${(component.index + "").padStart(7)} | ${indent} ${component.isProjectOwned ? logColor.reset : ""}${logColor.keyword}${component.modifier ? component.modifier + " " : ""}${logColor.action}${componentName}()${logColor.reset}`)
   } else {
    const isBuildTime = part === _ && componentName in _
    const value = isBuildTime ? _[componentName] : FS.readFileSync(component.path, component.isBinary ? "base64" : "utf-8")
    const parseAsJSON = typeof value === "string" && _.jsonExtensions.some(extension => componentName.endsWith("." + extension))
    const script = isBuildTime ? serialize(value) : parseAsJSON ? serialize(JSON.parse(value)) : component.isBinary ? serialize(value) : `${componentName.endsWith('.html') ? '/*html*/' : componentName.endsWith('.css') ? '/*css*/' : ''}\`${value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}\``
    echo(`@add-data@${indent} ${component.safeKey ?? componentName}: ${script},`)
    log(2, `${logColor.dim}${(component.index + "").padStart(7)} | ${indent} ${component.isProjectOwned ? logColor.reset : ""}${logColor.value}${componentName}${logColor.reset}`)
   }
  }
  if (part !== _) echo(`@close-part@${indent}},`)
 }

 serializeRecursive(_)

 log(2, `--------+-------------------------------------------
${(stats.part + "").padStart(7)} | parts
${(stats.data + "").padStart(7)} | values
${(stats.get + "").padStart(7)} | getters
${(stats.set + "").padStart(7)} | setters
${(stats.static + "").padStart(7)} | statics
${(stats.action + "").padStart(7)} | actions
--------+-------------------------------------------
${(stats.part + stats.data + stats.get + stats.set + stats.static + stats.action + "").padStart(7)} | components${logColor.reset}`)
 echo(`@close-ecosystem@}\n`)

 // Finish constructing the output artifact.
 const bootPath = Path.join(packagePath, "lib", "boot.js")
 echo(FS.readFileSync(bootPath, "utf-8"), bootPath)
 echo(`@close-bootstrap@}`)
 echo(`@add-invocation@ƒ()`)
})

const [artifactScript, sourceMap] = logScope(2, "\nProcessing queue...", () => {

 const
  sources = [],
  mappings = [],
  outputLines = [],
  sourcesMarks = [],
  sourcesLines = [],
  sourceIndices = {},
  sourcesContent = [],
  buildScriptPath = Path.join(packagePath, "lib", "pack.js"),
  buildScriptSource = FS.readFileSync(buildScriptPath, 'utf8'),
  sourceMarkPattern = /@[A-Za-z-0-9]+@/g

 for (const sourceCommand of sourceQueue) {
  const { script = buildScriptSource, literal, ln, indent = 0 } = sourceCommand
  const path = literal ? buildScriptSource : sourceCommand.path
  if (path === null) buildError(`Internal Error: source queue item missing path to content.`)
  const writeLineCommands = []
  const sourceIndex = sourceIndices[path] ??= (sources.push(path) - 1)
  const sourceContent = sourcesContent[sourceIndex] ??= script
  const sourceLines = sourcesLines[sourceIndex] ??= sourceContent.split("\n")

  if (literal) {

   const tokenize = false

   // Copy the given literal string from the file where the literal was created.
   const sourceMarks = sourcesMarks[sourceIndex] ??= sourceLines.reduce((marks, sourceLine, ln) => {
    for (const { 0: mark, index: col } of sourceLine.matchAll(sourceMarkPattern)) {
     if (mark in marks)
      throw `duplicate source position mark ${mark} in ${path} `
     marks[mark] = { ln, col }
    }
    return marks
   }, {})

   const sourceMark = literal.match(sourceMarkPattern)?.[0]

   if (!sourceMark)
    throw `source-mapped literal string must include a unique source mark to identify its position within ${path} \n${literal}`

   if (!(sourceMark in sourceMarks))
    throw `source mark ${sourceMark} was not found in ${path} - source must be the file where the given literal was constructed and mark must exist in said file as a single contiguous string`

   const literalLines = literal.slice(sourceMark.length).split("\n")
   const { ln, col } = sourceMarks[sourceMark]

   for (const sourceLine of literalLines)
    writeLineCommands.push({ sourceLine, ln, col: col + sourceMark.length, indent, tokenize })
  } else {

   const col = 0
   const tokenize = true

   if (typeof ln === "number") {

    const sourceLine = sourceLines[ln]

    // Copy the given line from the source file.
    writeLineCommands.push({ sourceLine, ln, col, indent, tokenize })
   } else {

    // Copy the entire file from the source file into the destination.
    for (let ln = 0; ln < sourceLines.length; ln++) {
     const sourceLine = sourceLines[ln]
     writeLineCommands.push({ sourceLine, ln, col, indent, tokenize })
    }
   }
  }

  for (const { sourceLine, ln, col, indent, tokenize } of writeLineCommands) {
   outputLines.push("".padEnd(indent) + sourceLine)
   if (buildConfig.mapping) mappings.push(
    (sourceLine && tokenize) ?
     [...sourceLine.matchAll(/\w+|\s+|\W+/g)].map(({ index }) => [
      indent + index,
      sourceIndex,
      ln,
      col + index
     ]) : [[
      indent,
      sourceIndex,
      ln,
      col
     ]]
   )
  }
 }

 return [outputLines.join("\n"), buildConfig.mapping ? logScope(1, "Generating source mapping data.", () => {
  const radix = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
  const encoderAbsolutePosition = [0, 0, 0, 0, 0]
  return JSON.stringify({
   version: 3,
   sourceFile: "sourceFile.js",
   sourceRoot: "",
   sources,
   names: [],
   sourcesContent,
   mappings: mappings.map(decodedLine => (
    (encoderAbsolutePosition[0] = 0),
    decodedLine
     .map(decodedSegment => {
      return decodedSegment
       .map((absoluteDecodedPlace, i) => {
        const signedRelativeDecodedPlace = absoluteDecodedPlace - encoderAbsolutePosition[i]
        encoderAbsolutePosition[i] = absoluteDecodedPlace
        if (signedRelativeDecodedPlace === 0) return "A"
        let unsignedRelativeDecodedPlace = Math.abs(signedRelativeDecodedPlace),
         encodedSegment = ""
        while (unsignedRelativeDecodedPlace > 0) {
         let characterIndex
         if (!encodedSegment) {
          characterIndex = (unsignedRelativeDecodedPlace & 15) * 2 + +!Object.is(signedRelativeDecodedPlace, unsignedRelativeDecodedPlace)
          unsignedRelativeDecodedPlace >>>= 4
         } else {
          characterIndex = unsignedRelativeDecodedPlace & 31
          unsignedRelativeDecodedPlace >>>= 5
         }
         if (unsignedRelativeDecodedPlace > 0) characterIndex |= 32
         encodedSegment += radix[characterIndex]
        }
        return encodedSegment
       })
       .join("")
     }).join(",")
   )).join(";"),
  }, null, 1)
 }) : null]
})

const
 archiveFolder = Path.resolve(projectPath, buildConfig.outputFolder),
 artifactPath = Path.join(archiveFolder, `${config.version}.js`),
 artifactSize = new TextEncoder().encode(artifactScript).length,
 sourceMapPath = Path.join(archiveFolder, `${config.version}.map`)

if (!FS.existsSync(archiveFolder)) FS.mkdirSync(archiveFolder)
FS.writeFileSync(artifactPath, artifactScript)
if (FS.existsSync(sourceMapPath)) FS.rmSync(sourceMapPath)
if (sourceMap) FS.writeFileSync(sourceMapPath, sourceMap)

if (config.verbosity === 0)
 log(0, `\nPacked to ${artifactPath} (${artifactSize.toLocaleString("en-US")} B) in ${Date.now() - startTime}ms\n`)
log(1, `\nBuild succeeded in     ${Date.now() - startTime}ms
Artifact written to    ${artifactPath}${sourceMap ? `
Source Map written to  ${sourceMapPath}` : ""}
Artifact ${config.verbosity === 1 ? `size          ${artifactSize.toLocaleString("en-US")} bytes\n` : " stats:"}`)
logAny(2, [{
 Mebibytes: { Quantity: artifactSize / 2 ** 20, Radix: '2²⁰', "Abbr.": 'MiB', Format: 'UTF-8' },
 Megabytes: { Quantity: artifactSize / 10 ** 6, Radix: '10⁶', "Abbr.": 'MB', Format: 'UTF-8' },
 Kibibytes: { Quantity: artifactSize / 2 ** 10, Radix: '2¹⁰', "Abbr.": 'KiB', Format: 'UTF-8' },
 Kilobytes: { Quantity: artifactSize / 10 ** 3, Radix: '10³', "Abbr.": 'KB', Format: 'UTF-8' },
 "Unicode code points": { Quantity: [...artifactScript].length, "Abbr.": 'UCP', Format: 'UTF-32' },
 "ECMA-262 string indices": { Quantity: artifactScript.length, "Abbr.": 'chars', Format: 'UTF-16' },
 "Bytes": { Quantity: artifactSize, Radix: '2⁸', "Abbr.": 'B', Format: 'UTF-8' },
 "Charms  (base-64 length)": { Quantity: Math.ceil((artifactSize * 8) / 6), Radix: '2⁶', "Abbr.": 'chm', Format: 'UTF-8' },
 "Bits": { Quantity: Math.ceil(artifactSize * 8), Radix: '2¹', "Abbr.": 'b', Format: 'UTF-8' },
}], "table")