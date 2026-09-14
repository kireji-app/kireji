define(thisScroller, {
 cardinality: { value: thisScroller.precision },
 content: { value: null, writable: true },
 listener: { value: scrollEvent => thisScroller.onscroll(scrollEvent) },
 container: { value: null, writable: true },
 observer: { value: null, writable: true },
 scrollBar: { value: null, writable: true },
 thumb: { value: null, writable: true },
 isSettingRIDFromScrollPosition: { value: false, writable: true },
 isSettingScrollPositionFromRID: { value: false, writable: true }
})