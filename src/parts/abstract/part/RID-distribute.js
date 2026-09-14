thisPart.updateRID(RID_IN)

const subparts = [...thisPart]

if (subparts.length) {
 if (subparts.some(subpart => subpart.cardinality !== 1n))
  throw __error(`basic parts can't distribute their RID to stateful subparts`)
}