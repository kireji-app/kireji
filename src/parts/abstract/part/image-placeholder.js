let imageWidth, imageHeight

let imageOwner = thisPart

while (imageOwner && !(IMAGE_NAME in imageOwner.components))
 imageOwner = imageOwner.prototype

if (!imageOwner)
 throw __error(`can't find image "${IMAGE_NAME}"`)

if (IMAGE_NAME.endsWith(".gif")) {
 const size = atob(imageOwner[IMAGE_NAME].slice(8, 16)).slice(0, 4)
 imageWidth = size.charCodeAt(0) | (size.charCodeAt(1) << 8)
 imageHeight = size.charCodeAt(2) | (size.charCodeAt(3) << 8)
} else if (IMAGE_NAME.endsWith(".png")) {
 const size = atob(imageOwner[IMAGE_NAME].slice(20, 32)).slice(1)
 imageWidth = (size.charCodeAt(0) << 24) | (size.charCodeAt(1) << 16) | (size.charCodeAt(2) << 8) | size.charCodeAt(3)
 imageHeight = (size.charCodeAt(4) << 24) | (size.charCodeAt(5) << 16) | (size.charCodeAt(6) << 8) | size.charCodeAt(7)
} else throw __error(`unsupported type for image "${IMAGE_NAME}" (action supports .gif and .png images only)`)

return `data:image/svg+xml;inert;${imageOwner.host}/${IMAGE_NAME},${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${imageHeight}"/>`)}`