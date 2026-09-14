const bodyDeclarations = []

return (
 imageSources.map(imageComponent => {
  const imageComponentKey = imageComponent.name
  const varName = `--${imageComponent[".."].value.host.replaceAll("-", "_").replaceAll(".", "-")}--${imageComponentKey.replaceAll("-", "_").replaceAll(".", "-")}`
  bodyDeclarations.push(`${varName}: url(data:image/${imageComponentKey.slice(-3)};base64,${imageComponent[".."].value[imageComponent.name]});`)
  return `\n img[src*=";${imageComponent[".."].value.host}/${imageComponentKey}"] { background: var(${varName}); background-size: 100%; animation: none }`
 }).join("") +
 `body {\n ${bodyDeclarations.join("\n ")}\n}`
)