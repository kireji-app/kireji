if (MODEL === null)
 return -1n

const isString = typeof MODEL === "string"

if (!isString && typeof MODEL !== "object")
 throw __error(`unsuported model type "${typeof MODEL}"`)

const subdomains = isString ? [MODEL] : Object.keys(MODEL)

if (!subdomains.length)
 return 0n

if (subdomains.length !== 1)
 throw __error(`multiple subdomain assignments not supported\n\t"${subdomains.join('"\n\t"')}"`)

const subdomain = subdomains[0]
const arm = thisMatch[subdomain]


if (!thisMatch.subparts.includes(arm))
 throw __error(`no subpart called "${subdomain}"\n\tAvailable subparts:\n\t"${thisMatch.subparts.map(subpart => subpart.subdomain).join('"\n\t"')}"`)

const resultRID = thisMatch.offsets.get(arm) + (isString ? 0n : arm.modelToRID(MODEL[subdomain]))

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID