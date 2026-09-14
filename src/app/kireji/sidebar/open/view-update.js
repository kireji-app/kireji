/** @type {IScroller<IOutliner<IKirejiAppSidebar, IPartAny>>} */

if (KirejiSidebar.open.model) {
 Q("tool-bar").after(KirejiSidebar.element)
 KirejiSidebar.view.scroller.addView()
} else {
 KirejiSidebar.view.scroller.removeView()
 KirejiSidebar.element.remove()
}