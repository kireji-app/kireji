// This type document represents everything that is available in the Component global scope.

// Logging utilities.
/** Logs a message to the console with the given verbosity. */
declare function log(verbosity: number, ...data: any[]): void
/** Logs a console warning with verbosity zero. */
declare function warn(...data: any[]): void
/** Logs a console debug message with verbosity zero. */
declare function debug(...data: any[]): void
/** Logs a console error with verbosity zero. */
declare function error(data: any[]): void
/** The root logging function used by other logging functions. Logs information to the console while also handling callbacks for attached log listeners. */
declare function logAny(verbosity, data: any[], method: keyof typeof console): void
/** Opens a collapsed log group with the given label at the given verbosity, calls the given callback (passing a log function with the same verbosity as an argument), closes the log group, then returns the result of the callback. */
declare function logScope(verbosity: number, LABEL: string, CALLBACK: (log: (...data) => void) => T): T
/** Attaches to all log events by adding the given callback to the list of callbacks that are called during log events.  */
declare function logAttach(callback: (verbosity: number, data: any[], method: string) => void, suppressLoopWarning: boolean = true): void
/** Detaches from all log by removing the given callback from the list of callbacks that are called during log events.  */
declare function logDetach(callback: (verbosity: number, data: any[], method: string) => void): void
/** Logs a table displaying the entropy and cardinality of the runtime state space of the given array of parts. */
declare function logEntropy(verbosity: number, ...parts: IPartAny[]): void
/** A special wrap around logScope which logs server events with a reliable server format. */
declare function logServerScope(col1, col2, col3, CALLBACK: (log: (...data) => void) => T): T
/** A collection of ANSI color codes for adding color to terminal log output. */
declare const logColor: Record<"dim" | "bold" | "reset" | "value" | "action" | "keyword" | "accessor", string>

// String utilties.
declare function wordWrap(text: string, width: number = 72, indent: number = 0): string
/** A code-gen function which turns runtime values, including objects, methods and bigint values, into strings which can then be evaluated as valid javascript. */
declare function serialize(value: any): void
declare function sanitizePropertyKey(propertyKey: string): string
declare function kebabCaseToCamelCase(words: string | string[], delimiter: string | RegExp = "-"): string
declare function camelCaseToKebabCase(camelCase: string): string
declare function kebabCaseToTitleCase(words: string | string[], delimiter = "-"): string
declare function titleCaseToCamelCase(title: string): string
declare function actionKeyToAccessorKey(actionKey: string): string
declare function accessorKeyToActionKey(accessorKey: string, modifier: string): string

// Host utilities.
/** Returns the part with the given host, throwing an error if no part exists with that host. */
declare function lookup(host): IPartAny
/** Resolves a relative host name (string) against an absolute base (host string or domain array) and returns an absolute host string. */
declare function resolveHost(host: string, base: string | string[], returnJoined: boolean = true): string | string[]
/** Evaluates its first argument and returns true if it is a well-formed, resolved (default) or unresolved host string. */
declare function validateHost(host: string, unresolved: boolean = false): boolean
/** An object that maps all hosts to their corresponding parts. */
declare const partsByHost: Record<string, IPartAny>
/** The immutable list of every component, in order they are listed in the artifact. */
declare const allComponents: IComponentDefinitionAny[]

// Object utilities.
/** Returns a shallow copy of `object` with `propertyKey` removed. Does not mutate the original object — the source object and its other properties are left untouched. Returns a new object containing every own enumerable property of `object` except `propertyKey`. */
declare function omit<T, K extends keyof T>(object: T, propertyKey: K): Omit<T, K>
/** Reads and removes `propertyKey` from `object` in a single step, returning the value that was stored there. Unlike {@link omit}, this function mutates `object` in place. Returns the value that was stored at `propertyKey` before deletion. */
declare function consume<T, K extends keyof T>(object: T, propertyKey: K): T[K]
/** Extends the definition of the given part by allowing the addition of custom properties.
 * 
 * All properties are added using this action.
 * 
 * No property descriptor should have its "enumerable" property set to true, as that would make the property appear to be a component which can only be added by adding a new file into the part's repository folder.
 * 
 * Properties with numeric keys or symbol keys aren't guaranteed to be evaluated in the order they were written in the define call so this method will throw an error if these property key types are used alongside other keys unless suppressSepcialKeyErrors is true. */
declare function define<T>(part: T, definition: IRuntimePropertyDefinitions<T>, suppressSpecialKeyErrors: boolean = false): T

// Reflection utilities.
/** The prototype part action which the currently running action overrides (if one is defined). */
declare function __base(...args): any
/** Uses reflection to generate an error that prints specific details about the part and component that called it. */
declare function __error(msg): Error
/** The current function, so that it can be called again from within itself. */
declare function __recurse(...args): any
/** The component object holding the currently running function. */
declare const __component: IComponentDefinitionAny


/** The immutable list of every part of the root space, in order of when they were reached during recursive part hydration. */
declare const allParts: IPartAny[]
/** The immutable list of every `.png` or `.gif` image in the ecosystem, used by optimization processes that reduce the size of the server-rendered artifact. */
declare const imageSources: IComponentDefinitionAny[]
/** The immutable list of every highly compressed stand-in for `.png` or `.gif` images in the ecosystem. When defined, these images are used in place of their larger counterparts in the server-rendered page. Only these images are included in the server-rendered page; all other images appear after client-size hydration is complete. */
declare const earlyImageSources: IComponentDefinitionAny[]
/** Builds the given serialized part instance but first building its prototype chain and then building its children before finally calling the part-specific `build.call(thisArg)` action its entire prototype chain (including itself; starting from the base type) with `thisArg` always being the part itself. If the part is already built, the method returns without doing anything. */
declare function collectDefine<T>(part: T, domains: string[], isRuntimeInstance: boolean = false): void

declare const config: IKirejiConfig

declare interface IEcosystem
 extends IMix<null, IPartAny>,
 IWebView {

 // Subparts.
 readonly app: IAppTLD
 readonly parts: IParts

 // Components.
 /** The git branch for the current build version. */
 readonly "branch": string
 /** A single boilerplate intro that shows basic info about the ecosystem. Mainly used to beautify build logs and command line output. */
 readonly "welcomeMessage": string
 /** The array of file type extensions that are known to have a JSON structure. */
 readonly jsonExtensions: string[]
 /** The array of keys representing object-valued config parameters. This is needed when unpacking to differentiate parts from other object-valued properties. */
 readonly configObjectKeys: string[]
 /** The array of property keys that are reserved by the framework in the root level of `part.json` files. This is used to compress and uncompress these files. */
 readonly reservedManifestKeys: string[]
 /** The date that the HEAD commit was added to the branch in git. */
 readonly "modified": string
 /** The name of the parent git repository folder, used to represent the name of the ecosystem itself. */
 readonly "subdomain": string
 /** The hash of the most recent git commit at build time. */
 readonly "gitSHA": string
 /** The version of the Kireji framework that was used to create the current build. */
 readonly "kirejiVersion": string
 /** The major version number of the ecosystem. */
 readonly "majorVersion": number
 /** The automatically generated HTTP identifier for the build. */
 readonly "ETag": string
 /** A string representing the integer number of random RID tests to apply to each model during validation. */
 readonly "modelTestDepth": string
 /** A string representing the integer number of random RID tests to assign to the ecosystem during index fetching validation. */
 readonly "indexTestDepth": string
 /** The current unix timestamp, acquired using the high-precision performance.now() + performance.timeOrigin. */
 readonly "now": DOMHighResTimeStamp
 /** A stylesheet containing CSS variables with `url()` values that correspond to images. Used to seamlessly hand-off image rendering from the server-rendered page to the client-rendered page without modifying the DOM. */
 readonly "images.css": string
 /** The open part's PWA manifest. */
 readonly "pwa.json": string
 /** An object serializing the desired landing model of the ecosystem. */
 readonly "landing-model.json": object
 /** A hexadecimal string computed at build time which represents a bitmask that compresses the ownership metadata for each component in the order they are listed in the allComponents array. */
 readonly "ownershipData": string
 /** Returns a packed version of the entire repo as a stand-alone script that boots the ecosystem. */
 readonly artifact: string
 /** Returns the given HTML document with images (using `early-*` compressed images for server- or offline-server-rendered snapshots) into the head as style tag(s). This is used for enhancing the first page appearance when using server-side rendering. When injecting early images, it scans the given document for image usages to determine which early images the snapshot requires. */
 readonly injectImages(HTML_DOCUMENT: string): string
 /** Handles standard anchor link clicks in one of four ways:
   * 1. For canonical links in the current app: calls `_.translateCanonicalPathname` on the anchor's href and then goes to the returned internal route.
   * 2. For links to other parts with no pathname: sets the current open part by navigating to the given host, bringing the current pathname with it.
   * 3. For canonical links to other parts: does both of the above.
   * 4. For links to origins outside of the ecosystem: opens a new tab that navigates to the anchor's href. */
 readonly point(POINTER_EVENT: PointerEvent, TARGET_ELEMENT: HTMLElement): void
 /** Translates an SEO-friendly canonical pathname into a versioned, stateful route, using the current ecosystem state as the base state. */
 readonly translateCanonicalPathname(CANONICAL_ROUTE: string): string
 /** Sets the configuration space to match the given request url string. */
 readonly setRoute(REQUEST_URL: string): void
 /** Performs automated build-time unit tests to validate the state of the build. */
 readonly validate(): void
 /** Navigates to the given host by setting the current location. An undo point is automatically set by the browser. @remarks Client-only */
 readonly gotoPart(HOST: string): void

 // Properties.
 /** The ecosystem's currently opened part, encoded by the host of the current URL. */
 readonly openTask: IPartAny
 /** The hash of the desired landing page, as computed from data parameters during the initial boot process. */
 readonly landingHash: string
 /** The RID of the desired landing page, as computed from data parameters during the initial boot process. */
 readonly landingRID: bigint
 /** A boolean that is set to `true` as soon as the RID is set for the first time. */
 readonly initialized: undefined | true
}

/** This is the root part of the ecosystem, considered the ecosystem itself. */
declare const _: IEcosystem
type _ = T

/** A string representing which of three known environments the ecosystem is running on.
 * * "node-cli"
 *     - Running in terminal as the kireji command line interface.
 *     - Unpacked in a clone of the project git repo in node.
 *     - It's called by `npx kireji ...` to perform operations like pack the repo into a single client artifact.
 * * "node-main"
 *     - Packed and archived, running in node.js as the main module via `node 1.23.js` (where `1.23` is replaced by the actual version number of the archive).
 *     - Runs as an HTTP proxy server which can be used to provide server-rendered snapshots and serve itself as a client-side artifact.
 *     - Its state is set by http requests at the designated port.
 * * "node-module"
 *     - Packed and archived, loaded in as a module via `require` by the main node module.
 *     - It acts as a proxy for a previous version of the project, when matching versioned URLs are fetched.
 *     - Its state is set by proxy requests passed through by the main node module.
 * * "offline-server"
 *     - Packed and deployed as the browser's ServiceWorker.
 *     - It's booted by the browser after a client registers it.
 *     - Its state is set by client fetch requests.
 * * "client"
 *     - Packed and deployed as a front-end framework hydrating a browser tab.
 *     - It's booted by a script tag added to the server- or offline-server-rendered html file.
 *     - Its state is initially set by `location.href` (whatever is in the address bar) and then set by user interaction thereafter. */
declare const environment: "node-cli" | "node-main" | "node-module" | "offline-server" | "client"

declare type IComponentDefinitionMap<T> = {
 [P in keyof T]: IComponentDefinition<T, T[P]>
} & {
 [name: string]: IComponentDefinition<T, any>
}

declare type ParseArgsOptionsConfig = import('node:util').ParseArgsOptionsConfig

type ConfigSchema =
 Omit<import('json-schema-typed').JSONSchema.Object, "properties"> & {
  properties?: Record<string, PropertySchema>
 }

type PropertySchema =
 import('json-schema-typed').JSONSchema.String |
 import('json-schema-typed').JSONSchema.Object |
 import('json-schema-typed').JSONSchema.Number |
 import('json-schema-typed').JSONSchema.Integer |
 import('json-schema-typed').JSONSchema.Array |
 import('json-schema-typed').JSONSchema.Boolean |
 import('json-schema-typed').JSONSchema.Null

/** Represents metadata for a single component. */
declare type IComponentDefinition<TOwner> =
 | IPartComponentDefinition<TOwner>
 | IDataComponentDefinition<TOwner>
 | IGetComponentDefinition<TOwner>
 | ISetComponentDefinition<TOwner>
 | IActionComponentDefinition<TOwner>

declare type IComponentDefinitionAny =
 | IPartComponentDefinition<IPartAny>
 | IDataComponentDefinition<IPartAny>
 | IGetComponentDefinition<IPartAny>
 | ISetComponentDefinition<IPartAny>
 | IActionComponentDefinition<IPartAny>

interface IPartComponentDefinition<TOwner>
 extends IComponentDefinitionBase<TOwner, IPartAny> {
 readonly kind: "part"
}

interface IDataComponentDefinition<TOwner>
 extends IComponentDefinitionBase<TOwner, any> {
 readonly kind: "data"
}

interface IGetComponentDefinition<TOwner>
 extends IComponentDefinitionBase<TOwner, (...args) => any> {
 readonly kind: "get"
 readonly base: IGetComponentDefinition<IPartAny>
 readonly accessor: IRuntimePropertyDefinition
}

interface ISetComponentDefinition<TOwner>
 extends IComponentDefinitionBase<TOwner, (...args) => any> {
 readonly kind: "set"
 readonly base: ISetComponentDefinition<IPartAny>
 readonly accessor: IRuntimePropertyDefinition
}

interface IActionComponentDefinition<TOwner>
 extends IComponentDefinitionBase<TOwner, (...args) => any> {
 readonly kind: "action"
 readonly base: IActionComponentDefinition<IPartAny>
}

declare interface IComponentDefinitionBase<TOwner, TValue>
 extends IRuntimePropertyDefinition<TOwner, TValue> {
 /** The component that owns the current component and whose value is the part on which the component is defined. Equal to `null` if the component represents the ecosystem root. */
 readonly "..": IPartComponentDefinition<IPartAny>
 /** The string used to name the component within its parent namespace. This is generated deterministically from the filename at build time. */
 readonly name: string
 /** The type of component. */
 readonly kind: string
 /** The archival size of the component in bytes (including any escape characters, base64 encoding, and the overhead of its sort key). */
 readonly size?: number
 /** A string representing the origin of the source that became the given component. If the component is not a part, this tells whether the source file originated in the kireji framework source files or the framework user's own project folder. If the component is a part, then this will only be "framework" if all of the immediate file components owned by the framework come from the framework itself. */
 readonly ownership: "framework" | "project"
 /** The index of the component in the `allComponents` array. */
 readonly index: number
}

/** The incoming request url string. @remarks Only in _.setRoute(). */
declare const REQUEST_URL: string

declare type IRuntimePropertyDefinitions<T> = {
 [P in keyof T]: IRuntimePropertyDefinition<T, T[P]>
} & {
 [propertyKey: string]: IRuntimePropertyDefinition<T, any>
}

declare type IRuntimePropertyDefinition<TOwner, TValue> = {
 /** A function which will be called immediately and whose return value will be assigned to the target object property. Inside this function, `this` refers to the object on which `define` is being called. This method will be called before moving on to the next property definition in the `define` call so that all properties that were defined before this property (including those properties that appear above this property in the same `define` call, even if they are also defined using `resolve`) are accessible inside this function at the time it is called. */
 resolve(this: TOwner, descriptor: IRuntimePropertyDefinition<TOwner, TValue>): TValue
 /** The value that will be assigned to the target object property. */
 readonly value: TValue
 /** Whether or not the value can be changed later. */
 readonly writable?: boolean
 /** Whether or not the property can be redefined later. */
 readonly configurable?: boolean
 /** If true, adds this property as a new serializable property. */
 readonly enumerable: never
}

/** A shorthand for document.querySelector */
declare const Q: typeof document.querySelector
/** Checks if the given pointer event occurred within the given dom rectangle. */
declare const inRect: (pointerEvent: PointerEvent, domRect: DOMRect) => boolean