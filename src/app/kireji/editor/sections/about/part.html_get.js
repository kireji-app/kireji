/** @type {IPartAny} */
const activePart = KirejiTabGroup.activeTab.component.value

return (
 "<div id=part-intro>" + (
  `<img src="${activePart.placeholderImage("part.png")}"/>` +
  "<div>" + (
   "<h3>" + (
    activePart.title ?? activePart.subdomain
   ) + "</h3>" + (
    activePart.host === "part.abstract.parts" ?
     "<span disabled>This part has no prototype.</span>" :
     `Extends <button ${KirejiEditor.pointAttr("point", activePart.prototype.component.index)}>` + (
      activePart.prototype.title ?? activePart.prototype.subdomain
     ) + '</button>'
   )
  ) + "</div>"
 ) + "</div>" +
 `<p id=description${activePart.description ? "" : " disabled"}>${activePart.description ?? "This part has no description."}</p>`
)