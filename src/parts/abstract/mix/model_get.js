if (thisMix.disabled)
 return null

const model = {}

for (const factor of thisMix)
 // if (factor.cardinality !== 1n)
 model[factor.subdomain] = factor.model

return model