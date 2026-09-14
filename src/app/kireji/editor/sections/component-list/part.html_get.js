/** @type {IPartAny} */
const activePart = KirejiTabGroup.activeTab.component.value
const partRecords = []
const nonPartRecords = []

for (const componentName in activePart.components) {
 const component = activePart.components[componentName]
 if (!component.kind) continue
 if (component.kind === "part") {
  /** @type {IPartAny} */
  const childPart = component.value
  partRecords.push(`<button class=child-part ${KirejiEditor.pointAttr("point", component.index)}><img src="${childPart.placeholderImage("part.png")}"/>${childPart.isInstance ? "" : "<i>"}${childPart.subdomain}${childPart.isInstance ? "" : "</i>"}<span class=component-size>${childPart.isClone ? "0 B (clone)" : childPart.component.size.toLocaleString() + " B"}</span></button>`)
  continue
 }
 nonPartRecords.push(KirejiApp.renderComponentHTML(activePart, componentName))
}

return `<part-rows>${partRecords.join("")}${nonPartRecords.join("")}</part-rows>`