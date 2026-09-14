/** @type {IOutliner<IKirejiAppSidebar<IPartAny>>} */
const oldView = KirejiSidebar[thisPart.subdomain]
oldView.scroller.removeView()
Q(`tool-bar>button:nth-child(${thisPart.index + 1})`).removeAttribute("data-active")