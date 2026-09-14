if (!/^[-a-z0-9/]*$/.test(PATHNAME))
 throw __error("Bad Canonical Path: " + PATHNAME)

const resolvingPart = lookup(HOST)
if (typeof resolvingPart.translateCanonicalPathname === "function")
 return resolvingPart.translateCanonicalPathname(PATHNAME, HASH)

throw __error("Unknown Canonical Path: " + PATHNAME)