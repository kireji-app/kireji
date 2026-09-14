if (typeof INCOMING_VERSION !== "string")
 throw __error(`version argument must be a string`)

const incoming = parseInt(INCOMING_VERSION)

if (isNaN(incoming))
 throw __error(`version "${INCOMING_VERSION}" is not formatted correctly`)

return incoming > _.majorVersion