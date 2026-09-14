const hasNoTabs = !KirejiTabGroup.openTabs.length
const previewTab = KirejiTabGroup.previewTab

if (KirejiTabGroup.openTabs.length !== KirejiTabGroup.viewedOpenTabs.length || KirejiTabGroup.viewedPermutationRID !== KirejiTabGroup.cachedPermutationRID || KirejiTabGroup.viewedPayloadRID !== KirejiTabGroup.payloadRID) {
 const tabContainer = Q("#tab-group")
 const existingTabCount = KirejiTabGroup.viewedOpenTabs.length
 const targetTabCount = KirejiTabGroup.openTabs.length
 const maxLength = Math.max(existingTabCount, targetTabCount)

 for (let i = 0; i < maxLength; i++) {
  if (targetTabCount <= i) {
   tabContainer.children[i].remove()
   continue
  }

  const newOpenTab = KirejiTabGroup.openTabs[i]
  const existingOpenTab = KirejiTabGroup.viewedOpenTabs[i]

  if (existingOpenTab === newOpenTab)
   continue

  const newTabElement = (() => {
   const offscreen = document.createElement("div")
   offscreen.innerHTML = KirejiTabGroup.renderTabHTML(newOpenTab.component, newOpenTab.payload, i)
   return offscreen.querySelector("tab-")
  })()

  if (existingOpenTab) {
   tabContainer.children[i].replaceWith(newTabElement)
   continue
  }

  tabContainer.appendChild(newTabElement)
 }
 KirejiTabGroup.viewedPermutationRID = KirejiTabGroup.cachedPermutationRID
 KirejiTabGroup.viewedPayloadRID = KirejiTabGroup.payloadRID
 KirejiTabGroup.viewedOpenTabs = [...KirejiTabGroup.openTabs]
}

if (KirejiTabGroup.viewedActiveTab && KirejiTabGroup.viewedActiveTab !== KirejiTabGroup.activeTab)
 Q(`tab-[data-active]`)?.removeAttribute("data-active")

if (KirejiTabGroup.viewedPreviewTab && KirejiTabGroup.viewedPreviewTab !== previewTab)
 Q(`tab-[data-preview]`)?.removeAttribute("data-preview")

const currentTabLayout = KirejiTabGroup.viewedActiveTab?.component.kind || "empty"

KirejiTabGroup.viewedActiveTab = KirejiTabGroup.activeTab
KirejiTabGroup.viewedPreviewTab = previewTab

if (!hasNoTabs) {
 const activeTabElement = Q(`tab-:nth-child(${KirejiTabGroup.activeTabIndex + 1})`)

 if (!activeTabElement.hasAttribute("data-active")) {
  activeTabElement.setAttribute("data-active", "")
  activeTabElement.scrollIntoView({
   behavior: "smooth",
   inline: 'nearest',
  })
 }

 KirejiTabGroup.attachListeners()

 const previewTabElement = KirejiTabGroup.previewTabIndex === null ? null : Q(`tab-:nth-child(${KirejiTabGroup.previewTabIndex + 1})`)

 if (previewTabElement && !previewTabElement.hasAttribute("data-preview"))
  previewTabElement.setAttribute("data-preview", "")
}

Q("#sidebar-view summary[data-active]")?.removeAttribute("data-active")

if (hasNoTabs)
 Q(`editor-view scroll-content`).innerHTML = KirejiEditor["empty-view.html"]
else {
 const targetComponent = KirejiTabGroup.viewedActiveTab.component
 if (currentTabLayout === "part") {
  if (targetComponent.kind === "part") {
   for (const section of KirejiEditorSections) {
    const element = Q(`#info-${section.subdomain}>section`)
    element.innerHTML = section["part.html"]
    if (section.subdomain.startsWith("state")) {
     if (!targetComponent.value.isInstance || section.subdomain === "state" && targetComponent.value.disabled)
      element.setAttribute("disabled", "")
     else
      element.removeAttribute("disabled")
    }
   }
  } else {
   Q(`editor-view scroll-content`).innerHTML = KirejiEditor["code-view.html"]
  }
  Q(`crumbs-`).innerHTML = KirejiEditor["crumbs.html"]
 } else if (currentTabLayout !== "part") {
  if (hasNoTabs) {
  } else if (targetComponent.kind !== "part") {
   Q('editor-view scroll-content').innerHTML = KirejiEditor["code-view.html"]
  } else {
   Q(`editor-view scroll-content`).innerHTML = KirejiEditor["part-view.html"]
  }
  Q(`crumbs-`).innerHTML = KirejiEditor["crumbs.html"]
 } else {
  if (targetComponent.kind !== "part") {
   Q(`editor-view scroll-content`).innerHTML = KirejiEditor["code-view.html"]
  } else {
   Q(`editor-view scroll-content`).innerHTML = KirejiEditor["part-view.html"]
  }
  Q(`crumbs-`).innerHTML = KirejiEditor["crumbs.html"]
 }
 Q(`#sidebar-view summary[data-index="${targetComponent.partIndex}"]`)?.setAttribute("data-active", "")
}