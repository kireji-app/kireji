/** @type {IKirejiAppSidebarWidthPointerConfig} */
const pointerConfig = {
 toolBarWidth: Q("tool-bar").clientWidth,
 sidebarWidthRIDCache: KirejiSidebarWidth.rid,
 down() {
  document.body.classList.add("dragging-width-handle")
 },
 drag(pointerEvent) {
  if (pointerEvent.clientX < (KirejiSidebarWidth.min / 2 + this.toolBarWidth)) {
   if (KirejiSidebar.open.model) {
    KirejiSidebar.open.clearRID()
    KirejiSidebarWidth.ensureRID(this.sidebarWidthRIDCache)
   }
  } else {
   const targetWidth = Math.min(Number(KirejiSidebarWidth.cardinality) - 1, Math.max(0, Math.trunc(pointerEvent.clientX) - KirejiSidebarWidth.min - this.toolBarWidth))
   KirejiSidebar.open.fillRID()
   KirejiSidebarWidth.ensureRID(BigInt(targetWidth))
  }
 },
 reset() {
  document.body.classList.remove("dragging-width-handle")
 },
 POINTER_EVENT,
 TARGET_ELEMENT
}

Pointer.handle(pointerConfig)