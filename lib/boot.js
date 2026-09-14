// Boot.

const environment = (() => {
 if (globalThis.constructor === globalThis.Window)
  return "client"

 if (globalThis.constructor === globalThis.ServiceWorkerGlobalScope)
  return "offline-server"

 globalThis.config = consumeArgs(process.argv.slice(2), projectConfig, validateHost).config

 if (require.main === module)
  return "node-main"

 return "node-module"
})()

if (!environment.startsWith("node-") && location.origin.endsWith("localhost:" + config.port))
 config.debug = true

log(0, `
${_.welcomeMessage}${environment}

+----------- BOOT BEGINNING -----------+
| Booting the Kireji Web Framework.    |
+--------------------------------------+
`)

define(_, {
 "..": {
  value: null
 },
 openTask: {
  value: null,
  writable: true
 },
 component: {
  value: {
   "..": null,
   kind: "part",
   name: _.subdomain,
   path: "",
   index: null,
   value: _,
   ownership: "project",
  }
 },
 domains: {
  value: []
 }
})

/** @type {IPartAny[]} */
const allParts = []

/** @type {IDataComponentDefinition<IPartAny>|IGetComponentDefinition<IPartAny>[]} */
const imageSources = []

/** @type {IDataComponentDefinition<IPartAny>|IGetComponentDefinition<IPartAny>[]} */
const earlyImageSources = []

const ownershipBits = BigInt(`0x` + _.ownershipData).toString(2)
const cloneParts = []
const stats = { part: 0, data: 0, get: 0, set: 0, static: 0, action: 0 }

/** @type {(componentOwner: IPartAny) => IPartAny} */
function collectDefine(componentOwner) {
 logScope(5, componentOwner.domains.join("."), () => {
  define(componentOwner, {
   host: {
    resolve() {
     if (this.host)
      throw new Error(`Part ${this.host} was already built.`)
     const host = this.domains.join(".")
     partsByHost[host] = this
     return host
    }
   },
   isClone: {
    resolve() {
     if (Object.hasOwn(this, "isClone"))
      return this.isClone

     // Shadow prototype property.
     return false
    }
   },
   manifest: {
    resolve() {

     // Account for manifest of inherited child part which was created by its parent part.
     /** @type {IPartManifest} */
     const manifest = this.manifest ?? componentOwner["part.json"] ?? {}

     // Prevent these properties from being inherited from the prototype manifest.
     manifest.name ??= null
     manifest.order ??= null // TODO: consider this?
     manifest.abstract ??= false

     // Declare my global name (if defined).
     if (manifest.name !== null)
      globalThis[manifest.name] = this

     /* By the time we call this part's build action, it has access to its parent and child global names.
        The availability of branches of the hierarchy other than its own is unpredictable. */
     return manifest
    }
   },
   subparts: {
    value: []
   },
   prototype: {
    resolve() {

     if (this === _.parts.abstract.part)
      return null

     const prototypeDomains = resolveHost(this.manifest.prototype ?? "part.~", this.host, false)
     const prototype = lookup(prototypeDomains.join("."))
     const parent = lookup(prototypeDomains.slice(1).join("."))

     // Build prototype chain before building self.
     if (!prototype.domains) collectDefine(define(prototype, {
      "..": {
       value: parent
      },
      domains: {
       value: prototypeDomains
      }
     }))

     for (const subdomain of prototype.subdomains) {

      const destinationChildPartExisted = this[subdomain] !== undefined

      /** @type {IPartAny} */
      const sourceChildPart = prototype[subdomain]

      /** @type {IPartAny} */
      const destinationChildPart = this[subdomain] ??= {}

      log(5, "inherit child part " + sourceChildPart.host)

      if (!destinationChildPartExisted) {
       cloneParts.push(destinationChildPart)
       define(destinationChildPart, {
        isClone: {
         value: true,
         configurable: true
        }
       })
      }

      define(destinationChildPart, {
       manifest: {
        configurable: true,
        value: destinationChildPart["part.json"] ?? {}
       }
      })

      destinationChildPart.manifest.abstract = sourceChildPart.manifest.abstract
      destinationChildPart.manifest.prototype = sourceChildPart.host + "."
     }

     // Inherit from the prototype.
     Object.setPrototypeOf(this, prototype)
     Object.setPrototypeOf(this.manifest, prototype.manifest)

     prototype.inheritors.push(this)

     return prototype
    }
   },
   subdomains: {
    resolve() {
     return Object.keys(this).filter(propertyKey => typeof this[propertyKey] === "object" && !propertyKey.includes(".") && !Array.isArray(this[propertyKey]))
    }
   },
   isInstance: {
    resolve() {
     return !this.manifest.abstract && (this[".."]?.isInstance || this === _)
    }
   },
   inheritors: {
    value: []
   },
   components: {
    resolve() {
     /** @type {IComponentDefinitionMap<IPartAny>} */
     const components = {}
     const encoder = new TextEncoder("utf-8")
     const accessorKeys = new Set()
     for (const componentName of Object.keys(componentOwner).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))) {
      /** @type {IComponentDefinitionBase} */
      const component = Object.getOwnPropertyDescriptor(componentOwner, componentName)
      if (!component.configurable) return
      const isStatic = componentName.startsWith("*")
      const propertyKey = componentName.slice(+isStatic)
      define(components, { [propertyKey]: { value: component, enumerable: true /* so we can still loop over them */ } })
      if (!isStatic) define(component, { writable: { value: false }, value: { value: component.value } })
      define(component, {
       name: {
        value: propertyKey
       },
       "..": {
        get() {
         return componentOwner.component
        }
       },
       kind: {
        resolve() {
         /** @type {IPartAny|(...args)=>any} */
         const value = component.value

         if (componentOwner.subdomains.includes(componentName)) {
          define(value, {
           subdomain: { value: componentName },
           component: { value: component },
          })
          if (componentName.includes("-")) define(componentOwner, { [kebabCaseToCamelCase(componentName)]: { value } })
          if (!value.domains) collectDefine(define(value, {
           "..": { value: componentOwner },
           domains: { value: [componentName, ...componentOwner.domains] },
          }))
          if (value.isInstance) componentOwner.subparts.push(value)
          return "part"
         }

         if (componentName.endsWith(".png") || componentName.endsWith(".gif")) {
          imageSources.push(component)
          if (componentName.startsWith("early-"))
           earlyImageSources.push(component)
         }

         if (isStatic) {
          component.resolver = consume(component, "value")
          delete component.writable
          define(component, {
           get: {
            value() {
             const value = component.resolver.call(this)
             define(this, { [component.name]: { value } })
             return value
            }
           }
          })
          return "static"
         }

         if (typeof value === "function") {

          if (!/^[gs]et[A-Z ]/.test(componentName))
           return "action"

          /** @type {"get"|"set"} */
          const kind = componentName.slice(0, 3)
          const args = kind === "set" ? ["VALUE"] : []
          const func = new Function(...args, `${kind === "get" ? "return " : ""}this["${componentName}"](${args.join("")})`)
          const accessorKey = actionKeyToAccessorKey(componentName)
          if (!(accessorKey in components)) {
           define(components, { [accessorKey]: { value: {}, enumerable: true } })
           accessorKeys.add(accessorKey)
          }
          define(components[accessorKey], { [kind]: { value: kind === "get" ? function getterAlias() { return this[componentName]() } : function setterAlias(VALUE) { this[componentName](VALUE) } } })
          define(component, { accessor: { value: components[accessorKey][kind] } })
          return kind
         }

         return "data"
        }
       },
       size: {
        resolve() {
         if (component.kind === "part")
          return Object.values(component.value.components).reduce((size, component) => {
           if (component.size === undefined) return size
           // TODO: Improve this 'heuristic' to be an exact size if possible.
           return component.name.length + 10 + size + (component.size ?? 0)
          }, 0)

         if (component.kind === "static")
          return encoder.encode("" + component.resolver).length

         if (component.kind === "data" && typeof component.value === "object")
          return encoder.encode(JSON.stringify(component.value)).length

         return encoder.encode("" + component.value).length
        }
       },
       path: {
        resolve() {
         return this.kind === "part" ? this.value.host : componentOwner.host + "/" + component.name
        }
       },
       base: {
        resolve() {
         let owner = componentOwner.prototype
         while (owner) {
          if (propertyKey in owner.components)
           return owner.components[propertyKey]
          owner = owner.prototype
         }
         return null
        }
       },
       index: {
        resolve(descriptor) {
         if (component.kind === "part" && component.value.isClone) {
          descriptor.configurable = true
          return -1
         }

         stats[component.kind]++
         return allComponents.push(component) - 1
        }
       },
       ownership: {
        value: ownershipBits[allComponents.length - 1] === "1" ? "project" : "framework"
       },
       partIndex: {
        get() {
         return this.kind === "part" ? this.value.partIndex : componentOwner.partIndex
        }
       },
       enumerable: {
        value: true
       },
       configurable: {
        value: isStatic
       },
      })
     }
     for (const accessorKey of accessorKeys) {
      const accessor = components[accessorKey]
      if (accessor.get && accessor.set) continue
      const partnerKind = accessor.get ? "set" : "get"
      let owner = componentOwner.prototype
      while (owner) {
       if (Reflect.ownKeys(owner.components).includes(accessorKey)) {
        const baseAccessor = owner.components[accessorKey]
        define(accessor, { [partnerKind]: { value: baseAccessor[partnerKind] } })
        break
       }
       owner = owner.prototype
      }
     }
     define(componentOwner, components, true)
     return components
    }
   },
   partIndex: {
    resolve() { return allParts.push(componentOwner) - 1 }
   }
  })
 })
}

define(_.parts.abstract.part, { [Symbol.iterator]: { value() { return this.subparts[Symbol.iterator]() } } })
collectDefine(_)
stats.part++
_.component.index = allComponents.length
allComponents.push(_.component)
for (const clonePart of cloneParts)
 define(clonePart.component, { index: { value: allComponents.push(clonePart.component) - 1 } })
_.component.partIndex = _.partIndex
log(1, allComponents.length + " components hydrated.")
Base.countAndSortInheritors()

logScope(2, "Building part tree", () => {
 for (const part of allParts) {
  if (part.isInstance) logScope(2, part.host, () => {
   part.callAlongChain("preBuild", false, true)
   part.callAlongChain("build", true, true)
  })
 }
 for (const part of allParts) {
  if (part.isInstance) logScope(2, part.host, () => {
   part.callAlongChain("postBuild", true, true)
  })
 }
})

log(0, `
+----------- BOOT SUCCEEDED -----------+
| Booted Successfully.                 |
|                                      |
| End of synchronous script execution. |
+--------------------------------------+`)