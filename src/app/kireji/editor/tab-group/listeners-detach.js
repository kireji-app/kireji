if (KirejiTabGroup.viewedActiveTab?.component.kind === "part" && KirejiTabGroup.viewedActiveTab.component.value.isInstance) {
 KirejiTabGroup.viewedActiveTab.component.value.detach("add", KirejiTabGroup, "listener")
 KirejiTabGroup.viewedActiveTab.component.value.detach("update", KirejiTabGroup, "listener")
 KirejiTabGroup.viewedActiveTab.component.value.detach("remove", KirejiTabGroup, "listener")
}