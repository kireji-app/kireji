Pointer.handle({
 click() {
  KirejiIssuesActiveOverlay.arm = KirejiIssueCommandPalette
  if (!KirejiIssueCommandPalette.hasDropdown)
   KirejiIssueCommandPalette.open()
 },
 TARGET_ELEMENT,
 POINTER_EVENT
})