return `<tool-bar>${KirejiToolBar.map(button =>
 `<button ${KirejiToolBar.pointAttr("point", button.subdomain)}${button === KirejiToolBar.arm ? " data-active" : ""}>${button["part.svg"]}</button>`
).join("")}</tool-bar>`