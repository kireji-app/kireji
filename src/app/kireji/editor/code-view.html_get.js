/** @type {Exclude<IComponentDefinitionAny, { kind: "part" }>} */
const activeTabComponent = KirejiTabGroup.activeTab.component

const codeLines = (() => {
 const isObject = _.jsonExtensions.some(extension => activeTabComponent.name.endsWith("." + extension))

 if (activeTabComponent.kind === "data")
  return HTML.sanitizeAttr(isObject ? JSON.stringify(activeTabComponent.value, null, 1) : activeTabComponent.value).split("\n")

 const functionBody = HTML.sanitizeAttr(activeTabComponent.value + "").split("\n").slice(1, -1)

 if (functionBody[0] === "const ƒt=this;") {
  functionBody.shift()
  for (let ln = 0; ln < functionBody.length; ln++)
   functionBody[ln] = functionBody[ln]
    .replaceAll(/(__\w+)\(ƒt,\d+,/g, "<span class=reflect>$1</span>(")
    .replaceAll(`ƒt`, "<span class=this>" + "thisPart" + "</span>")
 }

 return functionBody
})()

return `<section id=code-viewer>${codeLines.reduce((html, text, ln) => html + `<span class=code-line><span class=line-number>${ln}</span><code>${text || "\n"}</code></span>`, "")}</section>`