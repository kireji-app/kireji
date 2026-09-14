if (KirejiTabGroup.disabled)
 return null

return {
 activeTabIndex: KirejiTabGroup.activeTabIndex,
 previewTabIndex: KirejiTabGroup.previewTabIndex,
 openTabs: KirejiTabGroup.openTabs.map(({ component, payload }) => ({
  host: component.kind === "part" ? component.value.host : component[".."].value.host,
  componentName: component.kind !== "part" ? component.name : undefined,
  payload: Number(payload)
 }))
}