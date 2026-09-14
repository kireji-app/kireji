if (MODEL === null)
 return -1n

if (typeof MODEL !== "number")
 throw __error(`unsupported model type "${typeof MODEL}"`)

const resultRID = BigInt(Math.round(Math.min(Math.max(MODEL + 90, 0), 180) * 10))

if (resultRID >= thisGLTFGameCameraX.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisGLTFGameCameraX.cardinality}]`)

return resultRID