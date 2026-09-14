addUndoPoint()

thisPermutation.cachedPermutationRID = thisPermutation.permutationToRID(thisPermutation.instances)
thisPermutation.payloadRID = thisPermutation.payloadToRID(thisPermutation.instances)

const
 instanceCount = thisPermutation.instances.length,
 summarizedRID = thisPermutation.instanceOffsets[instanceCount] +
  thisPermutation.cachedPermutationRID
  * thisPermutation.payloadSizes[instanceCount]
  + thisPermutation.payloadRID

thisPermutation.ensureRID(summarizedRID)