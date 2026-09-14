/** @type {IPartAny} */
const activePart = KirejiTabGroup.activeTab.component.value

return KirejiEditorSections.map(section =>
 `<details class=info-section id=info-${section.subdomain}${section.model ? " open" : ""}>` + (
  `<summary ${section.pointAttr()}>` + (
   section.title
  ) + `</summary>` +
  `<section class=info-body ${section.subdomain.startsWith("state") && (!activePart.isInstance || section.subdomain === "state" && activePart.disabled) ? " disabled" : ""}>` + (
   section["part.html"]
  ) + `</section>`
 ) + `</details>`
).join("")