if (thisBitmask.disabled)
 return null

const model = []

for (const selectedNode of thisBitmask.selectedNodes)
 model.push(thisBitmask.nodeToModel(selectedNode))

return model