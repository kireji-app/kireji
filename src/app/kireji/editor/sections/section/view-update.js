const detailsElement = Q(`#info-${thisPart.subdomain}`)

if (detailsElement) {
 if (thisPart.model)
  detailsElement.setAttribute("open", "")
 else
  detailsElement.removeAttribute("open")
}