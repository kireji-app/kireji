if (KirejiTabGroup.activeTab?.component.kind === "part" && KirejiTabGroup.activeTab.component.value.isInstance) {
 KirejiTabGroup.activeTab.component.value.attach("add", KirejiTabGroup, "listener")
 KirejiTabGroup.activeTab.component.value.attach("update", KirejiTabGroup, "listener")
 KirejiTabGroup.activeTab.component.value.attach("remove", KirejiTabGroup, "listener")
}