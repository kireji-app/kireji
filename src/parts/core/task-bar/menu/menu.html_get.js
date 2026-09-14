const
 controls = [],
 sections = []

controls.push(AboutApp["menu-item.html"])

controls.push(`<a ${_.openTask === Desktop ? "disabled" : _.pointAttr()} href=https://${Desktop.host}>Show Desktop</a>`)

if (config.includeColor === "full" || (config.debug && config.includeColor.startsWith("debug-")))
 controls.push(Color["part.html"])

if (config.includeEra === "full" || (config.debug && config.includeEra.startsWith("debug-")))
 controls.push(Era["part.html"])

if (config.includeMenuItems === "full" || (config.debug && config.includeMenuItems === "local-only"))
 sections.push(`<ul id=app-control>${Menu.items.map(app => {
  const isCurrentOpenPart = app === _.openTask
  return `
 <li class=task-link${isCurrentOpenPart ? ` data-here` : ""}>
  <a ${isCurrentOpenPart ? "" : _.pointAttr()} href=https://${app.host}>
   <img src="${app.placeholderImage("part.png")}" class=part-icon />
   <span class=label>${app.titleMenu ?? app.title}</span>
  </a>
 </li>`
 }).join("")}</ul>`)

if (controls.length)
 sections.push(`\n <hr>\n <section id="settings">${controls.join(`\n  `)}</section>`)

return `<task-menu style="${Menu.arm.style}">${sections.join(`\n `)}</task-menu>`