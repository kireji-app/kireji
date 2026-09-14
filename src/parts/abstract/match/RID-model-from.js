if (RID_IN === -1n || thisMatch.length === 0)
 return null

const arms = [...thisMatch]

for (let index = 0; index < arms.length; index++) {
 const nextIndex = index + 1

 if (nextIndex === arms.length || RID_IN < thisMatch.offsets.get(arms[nextIndex])) {
  const arm = arms[index]
  const armRID = RID_IN - thisMatch.offsets.get(arm)
  return arm.cardinality === 1n ? arm.subdomain : {
   [arm.subdomain]: arm.modelFromRID(armRID)
  }
 }
}