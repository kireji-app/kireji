if (MODEL === null)
 return -1n

const resultRID = BigInt(MODEL)

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID