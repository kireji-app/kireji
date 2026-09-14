/** @type {IPartAny} */
const part = BITMASK_NODE.subject
return part.subdomains.map(subdomain => part[subdomain])