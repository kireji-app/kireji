if (!thisPart.isInstance)
 throw error(`can't set RID of abstract part`)

if (RID_IN === undefined)
 throw error(`undefined RID`)

if (typeof RID_IN !== "bigint")
 throw error(`invalid RID`)

if (RID_IN >= thisPart.cardinality || RID_IN < -1n)
 throw error(`RID out of range\n\tRID:${RID_IN}\n\tRange: [0, ${thisPart.cardinality}]`)

thisPart.previousRID = thisPart.rid
thisPart.rid = RID_IN
thisPart.wasEnabled = thisPart.enabled
thisPart.enabled = thisPart.rid >= 0
thisPart.disabled = thisPart.rid === -1n
thisPart.justEnabled = thisPart.enabled && !thisPart.wasEnabled
thisPart.justDisabled = !thisPart.enabled && thisPart.wasEnabled
thisPart.deltaRID = thisPart.rid - thisPart.previousRID

if (thisPart.deltaRID === 0n)
 warn(`RID Update Warning: Reassigned RID (${thisPart.rid}) to part.\n ${thisPart[".."] ? `${thisPart[".."].key} {\n  ${thisPart.key} : "${thisPart.host}" // <--- this part \n }` : thisPart.host}`)

thisPart.dirty = true