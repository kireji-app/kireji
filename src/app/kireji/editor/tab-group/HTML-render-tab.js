const isPart = TAB_COMPONENT.kind === "part"
const tabPart = isPart ? TAB_COMPONENT.value : TAB_COMPONENT[".."].value
const tabLabel = TAB_COMPONENT.name
const tabPartPath = tabPart === _ ? "" : tabPart[".."] === _ ? (isPart ? "" : tabPart.subdomain) : (isPart ? `.${tabPart[".."].subdomain}${tabPart[".."][".."] === _ ? '' : '...'}` : `.../${tabPart.subdomain}`)

return `<tab-${KirejiTabGroup.activeTabIndex === TAB_INDEX ? " data-active" : ""}${KirejiTabGroup.previewTabIndex === TAB_INDEX ? " data-preview" : ""}${` data-payload=${TAB_PAYLOAD}`}><button ${KirejiEditor.pointAttr()} tabIndex=0 class=tab-button><img src="${tabPart.placeholderImage("part.png")}"/>${tabLabel}${(tabPart === _ || tabPart[".."] === _) ? '' : `<span class=tab-path>${tabPartPath}</span>`}</button><button ${KirejiEditor.pointAttr("closePoint")} class=close-tab>&#10005</button></tab->`