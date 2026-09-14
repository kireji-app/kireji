if (RID_IN === -1n)
 return null

const targetPart = allParts[Number(RID_IN)]

if (!targetPart)
 throw __error(`RID out of range`)

return targetPart.host