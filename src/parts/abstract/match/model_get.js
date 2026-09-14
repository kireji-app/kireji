if (thisMatch.disabled || thisMatch.length === 0)
 return null

return thisMatch.arm.cardinality === 1n ? thisMatch.arm.subdomain : {
 [thisMatch.arm.subdomain]: thisMatch.arm.model
}