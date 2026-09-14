if (thisScroller.isSettingRIDFromScrollPosition) {
 thisScroller.isSettingRIDFromScrollPosition = false
} else {
 thisScroller.isSettingScrollPositionFromRID = true
 thisScroller.container.scrollTop = thisScroller.fraction * thisScroller.container.scrollHeight
}

thisScroller.container.style.setProperty("--scroller-translate-y", `-${100 * thisScroller.fraction}%`)
thisScroller.scrollBar.style.setProperty("--fraction", thisScroller.fraction)