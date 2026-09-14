/** @type {IPartAny} */
const activePart = KirejiTabGroup.activeTab.component.value

const recordSets = []

let prototype = activePart.prototype
while (prototype) {
 const records = []
 for (const componentName in prototype.components) {
  const component = prototype.components[componentName]
  if (component.kind === "part" || !component.kind) continue
  records.push(KirejiApp.renderComponentHTML(prototype, componentName))
 }
 recordSets.push(`<part-rows>${records.join("")}</part-rows>`)
 prototype = prototype.prototype
}

return recordSets.join("")