if (RID_IN === -1n)
 return null

const model = []

for (const node of thisBitmask.maskedNodeList)
 if (((1n << BigInt(node.maskIndex)) & RID_IN) > 0n)
  model.push(thisBitmask.getModelFromNode(node))

return model