const numberOfTabsOpen = BigInt(TABS.length)

// Prepare an empty Fenwick tree for converting absolute indices to availability-based indices.
const fenwick = KMath.createFenwickTree(BigInt(allComponents.length))

// Compile the array of unranked indices into a single permutation identifier.
let permutationRID = 0n
for (let currentTabIndex = 0n; currentTabIndex < numberOfTabsOpen; currentTabIndex++) {

 // Get the absolute tab component index.
 const trueIndexOfActiveTabComponent = BigInt(TABS[Number(currentTabIndex)].component.index)

 // Use the Fenwick tree to obtain the availability-based index of the tab component in the list of remaining components.
 const availabilityIndexOfActiveTabComponent = fenwick.partialSum(trueIndexOfActiveTabComponent - 1n)

 // Consume that index of the Fenwick tree in preparation for the next iteration.
 fenwick.remove(trueIndexOfActiveTabComponent)

 // Use mix-based logic to compile this index with the rest.
 const permutationFactorOfCurrentTabIndex = KirejiTabGroup.findPermutationFactor(numberOfTabsOpen, currentTabIndex)
 permutationRID += availabilityIndexOfActiveTabComponent * permutationFactorOfCurrentTabIndex
}

return permutationRID