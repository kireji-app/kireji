if (MODEL === null)
 return -1n

if ((thisPart.cardinality > Number.MAX_SAFE_INTEGER && typeof MODEL !== "string") || typeof MODEL !== "number")
 throw error(`unsupported model type "${typeof MODEL}"`)

const resultRID = BigInt(MODEL)

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID