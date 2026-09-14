if (RID_IN === -1n)
 return null

const model = {}
const factors = [...thisMix]

for (let i = factors.length - 1; i >= 0; i--) {
 const factor = factors[i]
 const placeValue = thisMix.placeValues.get(factor)
 model[factor.subdomain] = factor.modelFromRID(RID_IN / placeValue)
 RID_IN %= placeValue
}

return model