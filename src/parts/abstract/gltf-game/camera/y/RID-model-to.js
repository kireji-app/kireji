if (MODEL === null)
 return -1n

if (typeof MODEL !== "number")
 throw __error(`unsupported model type "${typeof MODEL}"`)

const resultRID = BigInt(Math.round((((MODEL % 360) + 360) % 360) * 10))

if (resultRID >= thisGLTFGameCameraY.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisGLTFGameCameraY.cardinality}]`)

return resultRID