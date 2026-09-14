if (thisScroller.container.classList.contains("locked") || !Client.hydrated)
 return

if (thisScroller.isSettingScrollPositionFromRID) {
 thisScroller.isSettingScrollPositionFromRID = false
 return
}

const maxY = thisScroller.container.scrollHeight
const newY = thisScroller.container.scrollTop
const scrollRID = BigInt(Math.trunc(Math.max(Math.min(maxY, newY), 0) / maxY * Number(thisScroller.cardinality - 1n)))

if (thisScroller.rid !== scrollRID) {
 thisScroller.isSettingRIDFromScrollPosition = true
 thisScroller.rid = scrollRID
}