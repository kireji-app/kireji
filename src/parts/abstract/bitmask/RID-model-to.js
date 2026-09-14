if (MODEL === null)
 return -1n

let resultRID = 0n

for (const model of MODEL) {

 const selectedNode = thisBitmask.nodeFromModel(model)

 if (!selectedNode) {
  warn(__error(`can't find node corresponding to model "${JSON.stringify(model)}"`))
  continue
 }

 if (!thisBitmask.maskedNodeList.includes(selectedNode)) {
  warn(__error(`node corresponding to model "${JSON.stringify(model)}" does not participate in masking`))
  continue
 }

 resultRID |= 1n << BigInt(selectedNode.maskIndex)
}

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID