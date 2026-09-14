/** @type {(component: IComponentDefinitionAny) => string} */
function generateCrumb(component) {
 return `<button ${KirejiEditor.pointAttr("point", component.index)}>${component.name}</button>`
}

if (KirejiTabGroup.activeTab) {
 const { component } = KirejiTabGroup.activeTab

 const crumbs = [generateCrumb(component)]

 let parentComponent = component[".."]

 while (parentComponent) {
  crumbs.push(generateCrumb(parentComponent))
  parentComponent = parentComponent[".."]
 }

 return crumbs.reverse().join(`<span></span>`)
}

return ""