if (RID_IN === -1n)
 return null

if (thisPart.cardinality > Number.MAX_SAFE_INTEGER)
 return RID.toHash(RID_IN)

return Number(RID_IN)