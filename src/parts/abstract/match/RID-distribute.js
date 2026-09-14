thisMatch.updateRID(RID_IN)

const arms = [...thisMatch]

if (RID_IN === -1n) {
 if (thisMatch.arm !== null)
  thisMatch.arm.distributeRID(-1n, SKIP_RUNTIME_STATE_DISTRIBUTION)
 thisMatch._arm = null
} else for (let index = 0; index < arms.length; index++) {
 const nextIndex = index + 1

 if (nextIndex === arms.length || RID_IN < thisMatch.offsets.get(arms[nextIndex])) {
  const oldArm = thisMatch.arm
  const newArm = arms[index]
  const armRID = RID_IN - thisMatch.offsets.get(newArm)

  if (oldArm && oldArm !== newArm)
   oldArm.distributeRID(-1n, SKIP_RUNTIME_STATE_DISTRIBUTION)

  newArm.distributeRID(armRID, SKIP_RUNTIME_STATE_DISTRIBUTION)
  thisMatch._arm = newArm
  break
 }
}