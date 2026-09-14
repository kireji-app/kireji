declare interface IPart<TOwner, TSubpart>
 extends Iterable<TSubpart> {

 // Components.
 [Symbol.iterator](): IterableIterator<TSubpart>
 /** A special description of an abstract part which is not propagated to its instance parts. */
 readonly "abstractDescription": string
 /** A special title of an abstract part which is not propagated to its instance parts. */
 readonly "abstractTitle": string
 /** An optional short description of the part. */
 readonly "description"?: string
 /** An decorative title that uses unicode bold and mathematical characters to render the part's host name. */
 readonly "fancyTitle"?: string
 /** The part's index in it's parent domain. */
 readonly "index": number
 /** The path to the part in its instance hierarchy. */
 readonly "path": string
 /** Whether or not the part is connected to the view root for the purpose of view action propagation. If false, the part should be ignored from view actions but should retain all other functionality including being able to be enabled, contributing to cardinality, and having RID changes propagate. */
 readonly "isOpen": boolean
 /** The subdomain name used to identify the part in its parent domain. */
 readonly "subdomain": string
 /** The number of subparts the part has. */
 readonly "length": number
 /** When read, generates a JSON-compatible model value from the state of the part and its subparts. When written, sets the part's RID to match the given model. */
 readonly "model": any
 /** The raw JSON string used to construct the object at `thisPart.manifest`. */
 readonly "part.json": string
 /** A png icon that can represent the part and - for app parts - used as the app's icon and browser favicon. */
 readonly "part.png": string
 /** A JavaScript snippet representing global access to the part, available from HTML event handler attributes after hydration. */
 readonly "runtimeReference": string
 /** An optional display name for the part. */
 readonly "title"?: string
 /** The component definition object representing the part as one of its parent's components. If the part is the ecosystem itself, this component is a special component that has no owner. */
 readonly component: IPartComponentDefinition<TOwner>
 /** Generates the attribute string that sets up an onpointerdown listener that calls `part[ACTION_NAME](event,this,...ARGS)`. Typically, use `pointer.handle({ ... })` within that action to react to manage complex events drag-and-drop, clicks, double clicks, etc. @remarks This approach will always use the pointer events (not click, touch or mouse events). Use `clickAttr` instead of `pointAttr` to create a traditional click event handler. */
 readonly pointAttr(ACTION_NAME: string = "point", ...ARGS: any[])
 /** Generates the attribute string that sets up an onclick listener that calls `part[ACTION_NAME](event,this,...ARGS)`. Using `pointAttr` with `pointer.handle({ ... })` is the preferred action of reacting to clicks but this event can be used for special cases like requesting a pointerlock, where the browser requires a proper click event. */
 readonly clickAttr(ACTION_NAME: string = "onclick", ...ARGS: any[])
 /** Registers a listener that calls `RECEIVER[CALLBACK_NAME](this)` after the event of the given type occurs. */
 readonly attach(EVENT_TYPE: string, RECEIVER: IPartAny, CALLBACK_NAME: string): void
 /** Unregisters the listener that calls `RECEIVER[CALLBACK_NAME](this)` after the event of the given type occurs. */
 readonly detach(EVENT_TYPE: string, RECEIVER: IPartAny, CALLBACK_NAME: string): void
 /** Calls receiver[callbackName](this) for every receiver/callback pair registered to the given event type. */
 readonly notify(EVENT_TYPE: string): void
 /** Can be used to prepare the part for the build process. */
 readonly preBuild(): void
 /** Computes the cardinality of the part from its subparts and defines its primary runtime properties. Unless overridden, the part's `preBuild()` signal will trigger the prototype root (Base) to calls this method automatically for every prototype in a part's chain, from Base outward. */
 readonly build(): void
 /** Finalizes and validates the part after the prototype chain (including the part) has successfully run its build action for every part in its prototype chain. Unless overridden, the part's `preBuild()` signal will trigger the prototype root (Base) to call this method automatically for every prototype in a part's chain, from Base outward. */
 readonly postBuild(): void
 /** Calls `loop()` on the part and then propagates the call leafward to all subparts. */
 readonly distributeLoop(): void
 /** Returns the subparts that meet the condition provided by FILTER_FUNCTION.  */
 readonly filter(FILTER_FUNCTION: (subpart: TSubpart, index: number, part: IPart<TOwner, TSubpart>) => TSubpart): TSubpart[]
 /** performs MAP_FUNCTION on every subpart of the part. */
 readonly forEach(MAP_FUNCTION: (subpart: TSubpart, index: number, part: IPart<TOwner, TSubpart>) => void): void
 /** Returns a boolean indicating whether or not the part includes the given SUBPART.  */
 readonly includes(SUBPART: TSubpart): boolean
 readonly reduce(REDUCE_FUNCTION: (result: TResult, subpart: TSubpart, index: number, part: IPart<TOwner, TSubpart>) => TResult, INITIAL_VALUE: TResult): TResult
 /** If defined, the per-frame update action for the part. Useful for implementing game features. */
 readonly loop?(): void
 /** Performs MAP_FUNCTION on every subpart of the part and returns an array of the results. */
 readonly map(MAP_FUNCTION: (subpart: TSubpart, index: number, part: IPart<TOwner, TSubpart>) => TResult): TResult[]
 /** Converts the given model to an RID without modifying the state of the part. */
 readonly modelToRID(MODEL: any): bigint
 /** Converts the given RID to a model without modifying the state of the part. */
 readonly modelFromRID(RID_IN: bigint): any
 /** A URI-encoded svg data segment that can represent the bounding box of a part image but is small enough to be inlined in image-heavy server-rendered views. */
 readonly placeholderImage(IMAGE_NAME: string): string
 /** A css variable representing the absolute css name of the given image, traversing the prototype chain if necessary. */
 readonly cssVariableOfImage(IMAGE_NAME: string): string
 /** Performs `thisPart.modelToRID()` on MODEL and then performs `thisPart.setRID()` on the resulting RID. Returns true if the part's RID changed. */
 readonly setModel(MODEL: any, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean = false): boolean
 /** Sets the RID on the part to match the landing model (or RID 0n, if the part is not mentioned in the landing model). Returns true if the part's RID changed. */
 readonly resetModel(MODEL: any, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean = false): boolean
 /** Returns the part's default model if defined in the landing model. Otherwise, returns the model corresponding to RID 0n. */
 readonly defaultModel: any
 /** Sets the part's RID, propagating it leafward and rootward and updating all views.
  * 
  * If SKIP_RUNTIME_STATE_DISTRIBUTION is true, the distribution flow will skip setting certain properties. It is assumed that these properties are being managed elsewhere. This is useful when a part's runtime state precision is greater than it's cardinality ("lossy" parts). */
 readonly setRID(RID_IN: bigint, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean = false): void
 /** Recomputes and then updates the part's RID in response to a change in the the given subpart's RID.
  * 
  * If the part has a parent, it calls collectRID on that parent, passing the signal rootward.
  * 
  * If DEPTH is a number greater than 0, the signal only propagates that many times (including the part itself). */
 readonly collectRID(SUBPARTS: TSubpart[], DEPTH: number): void
 /** Updates the part's RID to `RID_IN` and then recomputes all subpart RIDs to match.
  * 
  * For any active subparts, it calls distributeRID on them, passing the signal leafward.
  * 
  * To avoid redistributing the same RID, **check for RID changes *before* calling distributeRID**. */
 readonly distributeRID(RID_IN: bigint, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean = false): void
 /** If RID is in the part's range, sets the part to that RID while caching information about the previous RID. Otherwise, throws an error.
  * 
  * This action is called by both collectRID and distributeRID. It does not propagate the RID or update any views. */
 readonly updateRID(RID_IN: bigint): void
 /** Creates all the references the ecosystem needs to react to user interaction that couldn't be established by the server- or offline-server-rendered snapshot. This may also be called by parts that have just been enabled, especially if their `addView()` action relies on introducing the snippet into the DOM that they introduce into the snapshot. */
 readonly hydrateView(): void
 /** Adds view elements and references which the part needs to have across its entire non-negative RID range. It is called whenever the part's RID becomes non-negative and when a snapshot first hydrates. */
 readonly addView(): void
 /** An updating function which runs every time the RID of a part changes to something other than `-1n`. */
 readonly updateView(): void
 /** Removes all view elements and references that were added by `addView` or `updateView`. */
 readonly removeView(): void
 /** If the part was just enabled, calls addView then calls collectAddView on any parent, passing the signal rootward.*/
 readonly collectAddView(): void
 /** Whether the part is enabled or not, calls collectUpdateView on any parent, passing the signal rootward. If the part is enabled, calls the part's own updateView.*/
 readonly collectUpdateView(): void
 /** If the part was just disabled, calls removeView and then calls collectRemoveView on any parent, passing the signal rootward.*/
 readonly collectRemoveView(): void
 /** While the ecosystem is setting its RID for the very first time, this calls `hydrateView()` on the part and then passes the signal leafward. */
 readonly distributeHydrateView(): void
 /** If the part just became enabled, calls addView and then calls distributeAddView on all subparts, passing the signal leafward.*/
 readonly distributeAddView(): void
 /** If the part is enabled, calls updateView on it and then calls distributeUpdateView on all subparts, passing the signal leafward.*/
 readonly distributeUpdateView(): void
 /** If the part was enabled, calls distributeRemoveView on any subparts that were also enabled, passing the signal leafward. Then, if the part is no longer enabled, calls removeView on itself.*/
 readonly distributeRemoveView(): void
 /** Generates a returns a MathML string that depicts the cardinality equation of the platform. @param DEPTH the number of levels deep to expand the terms of the equation (up to Infinity) @param AS_EQUATION when true, begins the expression with something like `<math><msub><mi>k</mi><mi>part subdomain</mi></msub><mo>=</mo>...` @param PARENTHESIZE whether or not to add parenthesis around the expression (useful when it will be nested in a larger one) (they will only be added if the resulting expression is not a single term). */
 readonly mathML(DEPTH: number = 0, EQUATION_TYPE: string = "none", LABELS: boolean = false, PARENTHESIZE: boolean = false, WRAP_IN_MATH_TAG: boolean = true): string
 /** Returns an array of string terms and operators which, when joined, depict the part's cardinality collecting arithmetic. */
 readonly subpartMathML(DEPTH: number, LABELS: boolean): string[]
 /** Counts the number of type inheritors the part has while sorting each inheritor by its own inheritor count. */
 readonly countAndSortInheritors(): number
 /** Scans prototype chain (including the part itself) looking for *own* actions with the given property key. Each owned prototype action is called in sequence on the part itself (not the prototype that owns the action, if the action is owned by a prototype). If `FROM_ROOT` is true, the calls will start at the prototype root and work their way to the part. Otherwise, they will start with the part and work their way to the prototype root. If LOG_BEFORE_EACH is true, ACTION_KEY and the action owner's host are logged before each call. */
 readonly callAlongChain(ACTION_KEY: string, FROM_ROOT: boolean = false, LOG_BEFORE_EACH: boolean = false): any
 /** Adds `1n` (or `RID_IN`, if given) to the part's RID as long as the result is less than its maximum RID (or less than the minimum RID (`0n`) if `RID_IN` is negative). Otherwise, ensures the part is at its maximum RID (or at `0n`, if `RID_IN` is negative). Return true if the part's RID changed. */
 readonly incrementRID(RID_IN: bigint = 1n, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
 /** Sets the RID of the part to `0n`, if it isn't already there. Otherwise, does nothing. Returns true if the part's RID changed. */
 readonly clearRID(SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
 /** Adds `1n` (or `RID_IN`, if given) to the part's RID as long as the result is less than its maximum RID (or less than the minimum RID (`0n`) if `RID_IN` is negative). Otherwise, wraps any remaining RID back to `0n` (or back to its maximum, if `RID_IN` is negative). Returns true if the part's RID changed. */
 readonly toggleRID(RID_IN: bigint = 1n, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
 /** Randomizes the RID of the part. Because the new RID is completely random, there is a chance that it will be the same as the old RID. */
 readonly scrambleRID(): boolean
 /** If the part doesn't have the given RID, sets it immediately. Otherwise, does nothing. Returns true if the part's RID changed. */
 readonly ensureRID(RID_IN: bigint, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
 /** Ensures that the part has its maximum possible RID (equal to one less than its cardinality). */
 readonly fillRID(SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
 // Properties.
 /** The parent part.
  * 
  *  *Note: There is no* `_[".."]`. */
 readonly "..": TOwner
 /** The record of all event callbacks currently attached to the part. */
 readonly callbacks: Record<string, Record<string, [target: IPartAny, callbackName: string]>>
 /** The number of unique, non-negative RIDs the part supports, used heavily to compute routing across the user space. */
 readonly cardinality: bigint
 /** The difference between the current RID and the previous one. */
 readonly deltaRID: bigint
 /** True if the RID of the part just changed in the current, still incomplete RID propagation cycle.
  * 
  * Unlike other historical RID properties which hold information about the part's last RID change even if that change occurred one or more cycles ago, this property is always cleared at the end of the cycle so that view functions are not run multiple times. */
 readonly dirty: true | undefined
 /** Whether or not the part has an RID equal to `-1n`. */
 readonly disabled: boolean
 /** The array of subdomain names corresponding to `thisPart.host` split along ".". */
 readonly domains: string[]
 /** The set of parts which extend from the part. */
 readonly inheritors: IPartAny[]
 /** Whether or not the part has an RID greater than `-1n`. */
 readonly enabled: boolean
 /** The domain name used to identify the part. */
 readonly host: string
 /** A map of the component configurations that were used to add components to the part during hydration. */
 readonly components: IComponentDefinitionMap<this>
 /** If true, the part is a concrete part (called an instance). Only instances participate in the routing function, the running of own build actions, and the view event system. If false, the part is abstract. Only abstract parts can be extended to create other parts. The child part of an abstract part is always abstract. */
 readonly isInstance: boolean
 readonly kind: "part"
 /** True if the part was created as an inherited subpart of its parent part. */
 readonly isClone: boolean
 /** Whether or not the part just became enabled at the most recent RID change.
  * 
  * Equal to:
  * ```
  * thisPart.enabled && !thisPart.wasEnabled
  * ```*/
 readonly justEnabled: boolean
 /** Whether or not the part just became disabled at the most recent RID change.
  * 
  * Equal to:
  * ```
  * !thisPart.enabled && thisPart.wasEnabled
  * ```*/
 readonly justDisabled: boolean
 /** The object created by parsing the part's "part.json" and assigning its prototype to the part's prototype's own manifest. */
 readonly manifest: IPartManifest
 /** The previous RID of the part, changed at the last call to distributeRID or collectRID. */
 readonly previousRID: bigint
 /** The part's prototype part. @remarks The part `part.abstract.parts` does not have a prototype part. */
 readonly prototype?: IPartAny
 /** The current route identifier (RID) of the part, expressed as a bigint index into the virtual array of all of its valid states. When set, calls `thisPart.setRID(value)`*/
 readonly rid: bigint
 /** Whether or not the part has a running task */
 readonly running: boolean
 /** The array of child parts which are not abstract. */
 readonly subparts: TSubpart[]
 /** The list of subdomains for the part whose source code is currently being evaluated. */
 readonly subdomains: string[]
 /** Whether or not the part was enabled before the most recent RID change. */
 readonly wasEnabled: boolean
}

declare interface IPartManifest {
 /** An optional string that uniquely represents the part in the global namespace. */
 readonly name?: string
 /** An optional string array of subpart subdomains representing the explicit order that the subparts should take in the part's subpart array. This affects how parts are iterated over and how they are integrated into the hash function. */
 readonly order?: IPartAny[]
 /** The map of accessors and actions to their argument arrays. Action entries are only needed if the function takes arguments. The prototype of the actions object is set to the part's prototype's manifest actions object. If no object is defined in a manifest, the empty object will be created automatically. */
 readonly actions?: Record<string, string[]>
 /** Whether or not the part should be considered a subpart of its parent part (abstract = false) or an uninstanceable prototype for other parts (abstract = true). */
 readonly abstract?: boolean
 /** The relative or absolute host name of the part that this part inherits from. The default value is `part`. */
 readonly prototype?: IPartAny
 /** The optional list of keys that the part's type reserves for its internal purposes. This is used for error checking at build time. */
 readonly reservedKeys?: string[]
}

declare type IPartAny =
 IPart<IPartAny | null, IPartAny | null>

declare interface IWebView {

 // Components.
 /** The optional css content of the view, given the current state. */
 readonly "part.css"?: string
 /** The optional html content of the view, given the current state. */
 readonly "part.html"?: string
}

/** The part instance on which the current script is being called.
 * 
 * Alias for `this` to disambiguate it from globalThis in IDEs.*/
declare const thisPart: IPartAny
declare const Base = Abstract.part
type Base = T
/** Sets the current ecosystem RID and host app as the undo point (the state the back button will return to). */
declare function addUndoPoint(): void
/** The current incoming RID argument. @remarks Available within distributeRID, setRID, updateRID and modelFromRID actions only. */
declare const RID_IN: bigint
/** The part on which an event occurred. @remarks Where available as an argument passed to a part listener callback. */
declare const SENDER: IPartAny
/** If on the client, returns whether or not the server-rendered view has been taken over by the client front-end framework. */
declare const hydrated: boolean | null