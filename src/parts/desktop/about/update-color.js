if (Era.arm === Era.vintage) {
 AboutApp.scroller.removeView()
 // TODO: optimize
 Q("#img-css").innerHTML = _["images.css"]
 Q(".offline-server .swatch.free").setAttribute("style", "background:" + AboutApp.swatches.free)
 Q(".offline-server .swatch.used").setAttribute("style", "background:" + AboutApp.swatches.used)
 Q(".url-space .swatch.free").setAttribute("style", "background:" + AboutApp.swatches.free)
 Q(".url-space .swatch.used").setAttribute("style", "background:" + AboutApp.swatches.used)
 AboutApp.scroller.addView()
}