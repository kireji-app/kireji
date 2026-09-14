KirejiTabGroup.updateRID(RID_IN)

if (SKIP_RUNTIME_STATE_DISTRIBUTION)
 return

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
KirejiTabGroup.activeTabIndex = numberOfTabsOpen === 0n ? null : Number(RID_IN % numberOfTabsOpen)
RID_IN /= (numberOfTabsOpen === 0n ? 1n : numberOfTabsOpen)

// Extract the index of the preview tab.
KirejiTabGroup.previewTabIndex = RID_IN === numberOfTabsOpen ? null : Number(RID_IN)

// Conditionally extract the component data for each of the open tabs.
if (numberOfTabsOpen !== KirejiTabGroup.openTabs.length || KirejiTabGroup.cachedPermutationRID !== permutationRID || KirejiTabGroup.payloadRID !== payloadRID) {

 // Cache the permutation RID to avoid unnecessarily repeating this expensive operation.
 KirejiTabGroup.cachedPermutationRID = permutationRID
 KirejiTabGroup.payloadRID = payloadRID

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
  const payload = payloadRID % KirejiTabGroup.payloadCardinality
  payloadRID /= KirejiTabGroup.payloadCardinality

  // Match the component index with the actual component.
  KirejiTabGroup.openTabs[currentTabIndex] = {
   component: allComponents[Number(trueIndexOfActiveTabComponent)],
   payload
  }
 }

 // Prune extra tab models.
 while (numberOfTabsOpen < KirejiTabGroup.openTabs.length)
  KirejiTabGroup.openTabs.pop()
}