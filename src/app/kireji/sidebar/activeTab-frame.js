if (!KirejiSidebar.open.model || KirejiTabGroup.openTabs.length === 0)
 return

const openTabComponent = KirejiTabGroup.activeTab.component
const currentNode = KirejiSidebar.view.folderMask.nodesBySubject.get(openTabComponent.kind === "part" ? openTabComponent.value : openTabComponent[".."].value)
// Open folders if necessary to expose the active tab element.
let parentNode = currentNode.parentNode
let finalRID = KirejiSidebar.view.folderMask.rid

while (parentNode) {
 finalRID |= 1n << BigInt(parentNode.maskIndex)
 parentNode = parentNode.parentNode
}

KirejiSidebar.view.folderMask.ensureRID(finalRID)

// Scroll to the tab if necessary.
const { top: sidebarTop, bottom: sidebarBottom } = KirejiSidebar.view.scroller.container.getBoundingClientRect()
const item = KirejiSidebar.view.scroller.container.querySelector(`[data-index="${openTabComponent.partIndex}"]`)
const { top, bottom } = item.getBoundingClientRect()

if ((bottom > sidebarBottom) || (top < sidebarTop))
 item.scrollIntoView({ behavior: 'instant', block: 'center', })