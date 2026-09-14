/** @type {IPartAny[]} */
const ownChildParts = __base()

return ownChildParts.sort((a, b) => b.inheritors.length - a.inheritors.length)