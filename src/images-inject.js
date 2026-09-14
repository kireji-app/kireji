let injection

const [headHTML, bodyHTML] = HTML_DOCUMENT.split(/\s*<\/head>\s*/)

if (environment.startsWith("node")) {

 const bodyDeclarations = []
 const earlies = {}

 for (const [, host, imageComponentKey] of bodyHTML.matchAll(/data:image\/svg\+xml;inert;(.+?)\/(.+?),/g))
  (earlies[host] ??= new Set()).add(imageComponentKey)

 for (const [, host, imageComponentKey] of headHTML.matchAll(/var\(--(.+?)--(.+?)\)/g))
  (earlies[host.replaceAll("-", ".").replaceAll("_", "-")] ??= new Set()).add(imageComponentKey.replace("-", ".").replaceAll("_", "-"))

 injection = /* html */`<style id="img-css"></style>
  <style id="early-img-css">${earlyImageSources.map(earlyImageComponent => {
  const imageComponentKey = earlyImageComponent.name.slice(6)
  if (earlies[earlyImageComponent[".."].value.host]?.has(imageComponentKey)) {
   const varName = `--${earlyImageComponent[".."].value.host.replaceAll("-", "_").replaceAll(".", "-")}--${imageComponentKey.replaceAll("-", "_").replaceAll(".", "-")}`
   /* Valid for .png, .gif and .jpeg images only */
   bodyDeclarations.push(`${varName}: url(data:image/${imageComponentKey.slice(-3)};base64,${earlyImageComponent[".."].value["early-" + imageComponentKey]});`)
   return /* css */`
 img[src*=";${earlyImageComponent[".."].value.host}/${imageComponentKey}"] { background: var(${varName}); background-size: 100%; animation: none }`
  }
  return ""
 }).join("") +
  `body {\n ${bodyDeclarations.join("\n ")}\n}`}</style>`
} else {
 injection = /* html */`<style id="img-css">${_["images.css"]}</style>`
}

return /* html */`${headHTML}
  ${injection}
 </head>
 ${bodyHTML}`