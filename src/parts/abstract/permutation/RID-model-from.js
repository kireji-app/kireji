if (RID_IN === -1n)
 return null

const instances = []

// Extract the number of instances.
const instanceCount = (() => {
 let estimate = thisPermutation.instanceBitDepths[RID_IN.toString(2).length]
 if (RID_IN < thisPermutation.instanceOffsets[estimate])
  estimate--
 else if (RID_IN >= thisPermutation.instanceOffsets[estimate + 1n])
  estimate++
 RID_IN -= thisPermutation.instanceOffsets[estimate]
 return estimate
})()

if (instanceCount) {
 // Extract the per-instance payload data.
 let payloadRID = RID_IN % thisPermutation.payloadSizes[instanceCount]
 RID_IN /= thisPermutation.payloadSizes[instanceCount]

 // Extract the thisPermutation data.
 let permutationRID = RID_IN % thisPermutation.permutationSizes[instanceCount]
 RID_IN /= thisPermutation.permutationSizes[instanceCount]

 // Prepare an empty Fenwick tree for converting availability-based indices to absolute indices.
 const fenwick = KMath.createFenwickTree(BigInt(thisPermutation.superset.length))

 for (let currentInstanceIndex = 0n; currentInstanceIndex < instanceCount; currentInstanceIndex++) {

  // Use mix-based logic to extract the current instances's availability-based subject index.
  const permutationFactorOfCurrentInstanceIndex = thisPermutation.findPermutationFactor(instanceCount, currentInstanceIndex)
  const lehmerCode = permutationRID / permutationFactorOfCurrentInstanceIndex
  permutationRID %= permutationFactorOfCurrentInstanceIndex

  // Use the Fenwick tree to obtain the true index of the instance's subject in the list of all subjects.
  const trueIndexOfActiveInstanceSubject = fenwick.indexOfPartialSum(lehmerCode)

  // Consume that index of the Fenwick tree in preparation for the next iteration.
  fenwick.remove(trueIndexOfActiveInstanceSubject)

  // Use mix-based logic to extract the current instances's data payload.
  const instanceRID = payloadRID % thisPermutation.payloadCardinality
  payloadRID /= thisPermutation.payloadCardinality

  instances[currentInstanceIndex] = thisPermutation.modelFromInstanceRID(trueIndexOfActiveInstanceSubject, instanceRID)
 }
}

return { instances }