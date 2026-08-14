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

// Conditionally extract the file data for each of the open tabs.
if (numberOfTabsOpen !== KirejiTabGroup.openTabs.length || KirejiTabGroup.permutationRID !== permutationRID || KirejiTabGroup.payloadRID !== payloadRID) {

 // Cache the permutation RID to avoid unnecessarily repeating this expensive operation.
 KirejiTabGroup.permutationRID = permutationRID
 KirejiTabGroup.payloadRID = payloadRID

 // Prepare an empty Fenwick tree for converting availability-based indices to absolute indices.
 const fenwick = KMath.createFenwickTree(BigInt(allSubjects.length))

 for (let currentTabIndex = 0n; currentTabIndex < numberOfTabsOpen; currentTabIndex++) {

  // Use mix-based logic to extract the current tab's availability-based item index.
  const permutationFactorOfCurrentTabIndex = KirejiTabGroup.getPermutationFactor(numberOfTabsOpen, currentTabIndex)
  const availabilityIndexOfActiveTabSubject = permutationRID / permutationFactorOfCurrentTabIndex
  permutationRID %= permutationFactorOfCurrentTabIndex

  // Use the Fenwick tree to obtain the true index of the tab subject in the list of all subjects.
  const trueIndexOfActiveTabSubject = fenwick.indexOfPartialSum(availabilityIndexOfActiveTabSubject)

  // Consume that index of the Fenwick tree in preparation for the next iteration.
  fenwick.remove(trueIndexOfActiveTabSubject)

  // Use mix-based logic to extract the current tab's data payload.
  const payload = payloadRID % KirejiTabGroup.payloadCardinality
  payloadRID /= KirejiTabGroup.payloadCardinality

  // Match the subject index with the actual subject.
  KirejiTabGroup.openTabs[currentTabIndex] = {
   subject: allSubjects[Number(trueIndexOfActiveTabSubject)],
   payload
  }
 }

 // Prune extra tab models.
 while (numberOfTabsOpen < KirejiTabGroup.openTabs.length)
  KirejiTabGroup.openTabs.pop()
}