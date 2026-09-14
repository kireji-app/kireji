if (MODEL === null)
 return -1n

if (typeof MODEL !== "object")
 throw __error(`unsupport model type "${typeof MODEL}"`)

const subdomains = Object.keys(MODEL)

if (!subdomains.length)
 return 0n

let resultRID = 0n

for (const subdomain of subdomains) {
 const factor = thisMix[subdomain]

 if (!factor) {
  warn(__error(`can't find factor ${subdomain}`))
  continue
 }
 try {
  resultRID += factor.modelToRID(MODEL[subdomain]) * thisMix.placeValues.get(factor)
 } catch (e) {
  warn(e)
 }
}

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID