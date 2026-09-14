if (typeof RID_IN !== "bigint")
 throw __error(`the given value must be of type "bigint" (got ${typeof RID_IN}).`)

return thisPart.ensureRID(KMath.clamp(thisPart.rid + RID_IN, 0n, thisPart.cardinality - 1n), SKIP_RUNTIME_STATE_DISTRIBUTION)