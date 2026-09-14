if (MODEL === null)
 return -1n

const validTabs = []

let activeTabRID = BigInt(MODEL.activeTabIndex ?? 0)
let previewTabRID = BigInt(MODEL.previewTabIndex ?? MODEL.openTabs.length)

let invalidTabCount = 0n

for (let i = 0n; i < MODEL.openTabs.length; i++) {
 const { host, componentName, payload } = MODEL.openTabs[i]
 const part = lookup(host)

 if (part) {
  if (componentName === undefined || componentName in part.components) {
   if (payload === undefined || typeof payload === "number") {
    if (payload === undefined || BigInt(payload) >= 0n && BigInt(payload) < KirejiTabGroup.payloadCardinality) {
     const component = componentName ? part.components[componentName] : part.component
     validTabs.push({ component, payload: payload ?? 0 })
     continue
    } else warn(__error(`out of range payload ${payload} (tab ${i})`))
   } else warn(__error(`unsupported payload type "${typeof payload}" (tab ${i})`))
  } else warn(__error(`can't find component "${componentName}" on part "${host}" (tab ${i})`))
 } else warn(__error(`can't find part "${host}" (tab ${i})`))

 const invalidTabIndex = i - invalidTabCount++
 if (invalidTabIndex < activeTabRID || (activeTabRID && activeTabRID === invalidTabIndex))
  activeTabRID--
 if (invalidTabIndex < previewTabRID || (previewTabRID && previewTabRID === invalidTabIndex))
  previewTabRID--
}

const numberOfTabsOpen = validTabs.length

const resultRID = KirejiTabGroup.tabOffsets[numberOfTabsOpen] +
 (
  (
   previewTabRID
   * BigInt(numberOfTabsOpen)
   + activeTabRID
  )
  * KirejiTabGroup.permutationSizes[numberOfTabsOpen]
  + KirejiTabGroup.permutationToRID(validTabs)
 )
 * KirejiTabGroup.payloadSizes[numberOfTabsOpen]
 + KirejiTabGroup.payloadToRID(validTabs)

if (resultRID >= thisPart.cardinality || resultRID < 0n)
 throw __error(`RID out of range\n\tRID:${resultRID}\n\tRange: [0, ${thisPart.cardinality}]`)

return resultRID