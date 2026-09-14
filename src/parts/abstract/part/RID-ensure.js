if (typeof RID_IN !== "bigint")
 throw __error(`the given value must be of type "bigint" (got ${typeof RID_IN}).`)

const isChangingRID = thisPart.rid !== RID_IN

if (isChangingRID)
 thisPart.setRID(RID_IN, SKIP_RUNTIME_STATE_DISTRIBUTION)

return isChangingRID