if (lookup(MODEL.host)) {
 if (typeof MODEL.top === "number" && MODEL.top < 2000) {
  if (typeof MODEL.left === "number" && MODEL.left < 2000) {
   if (typeof MODEL.width === "number" && MODEL.width < 2000) {
    if (typeof MODEL.height === "number" && MODEL.height < 2000) {
     return true
    } else throw __error(`invalid height`)
   } else throw __error(`invalid width`)
  } else throw __error(`invalid left`)
 } else throw __error(`invalid top`)
} else throw __error(`can't find part "${MODEL.host}"`)