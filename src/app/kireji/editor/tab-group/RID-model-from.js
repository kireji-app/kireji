if (RID_IN === -1n)
 return null

const model = {
 openTabs: []
}

// Extract the number of open tabs.
const numberOfTabsOpen = (() => {
 let estimate = KirejiTabGroup.tabBitDepths[RID_IN.toString(2).length]
 if (RID_IN < KirejiTabGroup.tabOffsets[estimate])
  estimate--
 else if (RID_IN >= KirejiTabGroup.tabOffsets[estimate + 1n])
  estimate++
 RID_IN -= KirejiTabGroup.tabOffsets[estimate]
 return estimate
})()

// Extract the per-tab payload data.
let payloadRID = RID_IN % KirejiTabGroup.payloadSizes[numberOfTabsOpen]
RID_IN /= KirejiTabGroup.payloadSizes[numberOfTabsOpen]

// Extract the permutation data.
let permutationRID = RID_IN % KirejiTabGroup.permutationSizes[numberOfTabsOpen]
RID_IN /= KirejiTabGroup.permutationSizes[numberOfTabsOpen]

// Extract the index of the active tab.
model.activeTabIndex = numberOfTabsOpen === 0n ? null : Number(RID_IN % numberOfTabsOpen)
RID_IN /= (numberOfTabsOpen === 0n ? 1n : numberOfTabsOpen)

// Extract the index of the preview tab.
model.previewTabIndex = RID_IN === numberOfTabsOpen ? null : Number(RID_IN)

if (numberOfTabsOpen) {

 // Prepare an empty Fenwick tree for converting availability-based indices to absolute indices.
 const fenwick = KMath.createFenwickTree(BigInt(allComponents.length))

 for (let currentTabIndex = 0n; currentTabIndex < numberOfTabsOpen; currentTabIndex++) {

  // Use mix-based logic to extract the current tab's availability-based item index.
  const permutationFactorOfCurrentTabIndex = KirejiTabGroup.findPermutationFactor(numberOfTabsOpen, currentTabIndex)
  const availabilityIndexOfActiveTabComponent = permutationRID / permutationFactorOfCurrentTabIndex
  permutationRID %= permutationFactorOfCurrentTabIndex

  // Use the Fenwick tree to obtain the true index of the tab component in the list of all components.
  const trueIndexOfActiveTabComponent = fenwick.indexOfPartialSum(availabilityIndexOfActiveTabComponent)

  // Consume that index of the Fenwick tree in preparation for the next iteration.
  fenwick.remove(trueIndexOfActiveTabComponent)

  // Use mix-based logic to extract the current tab's data payload.
  const instanceRID = Number(payloadRID % KirejiTabGroup.payloadCardinality)
  payloadRID /= KirejiTabGroup.payloadCardinality

  const component = allComponents[Number(trueIndexOfActiveTabComponent)]

  // Match the component index with the actual component.
  model.openTabs[currentTabIndex] = {
   host: component.kind === "part" ? component.value.host : component[".."].value.host,
   componentName: component.kind !== "part" ? component.name : undefined,
   payload: instanceRID
  }
 }
}

return model