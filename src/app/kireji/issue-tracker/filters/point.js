Pointer.handle({
 click() {
  if (TARGET_ELEMENT.hasAttribute("data-order")) {
   KirejiIssueFilters.order.descending.toggleRID()
   return
  }

  const className = TARGET_ELEMENT.classList.values().find(className => className.startsWith("issue-"))

  if (!className)
   throw __error("Unexpected item passed to issue filter's pointer handler.")

  const filterKey = className.split("-").pop()

  if (className.includes("filter")) {
   if (KirejiIssuesActiveOverlay.model === filterKey + "-dropdown")
    KirejiIssuesActiveOverlay.arm = KirejiIssueCommandPalette
   else
    KirejiIssuesActiveOverlay.model = filterKey + "-dropdown"
  } else {
   KirejiIssueFilters.order.descending.clearRID()
   KirejiIssueFilters.order.by.model = filterKey
  }
 },
 TARGET_ELEMENT,
 POINTER_EVENT
})