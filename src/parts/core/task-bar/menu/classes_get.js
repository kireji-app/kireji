const bodyClassList = []

if (Menu.arm?.subdomain === "open")
 bodyClassList.push("menu-fully-open")

if (Menu.arm?.subdomain !== "closed")
 bodyClassList.push("menu-pressed")

return bodyClassList