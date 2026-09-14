let imgOwner = thisPart

while (imgOwner && !(IMAGE_NAME in imgOwner.components))
 imgOwner = imgOwner.prototype

if (!imgOwner)
 throw __error(`can't find image "${IMAGE_NAME}"`)

return `var(--${imgOwner.host.replaceAll("-", "_").replaceAll(".", "-")}--${IMAGE_NAME.replaceAll("-", "_").replaceAll(".", "-")})`