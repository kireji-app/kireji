if (typeof RID_IN !== "bigint")
 throw __error(`the given value must be of type "bigint" (got ${typeof RID_IN}).`)

return thisPart.ensureRID(KMath.mod(thisPart.rid + RID_IN, thisPart.cardinality), SKIP_RUNTIME_STATE_DISTRIBUTION)