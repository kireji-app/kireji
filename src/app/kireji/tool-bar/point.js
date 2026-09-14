Pointer.handle({
 click() {
  if (KirejiToolBar.model !== BUTTON_SUBDOMAIN) {
   KirejiToolBar.model = BUTTON_SUBDOMAIN
   KirejiSidebar.open.fillRID()
  } else KirejiSidebar.open.toggleRID()
 },
 POINTER_EVENT,
 TARGET_ELEMENT,
 focus: "down"
})