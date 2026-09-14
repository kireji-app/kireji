const { kind, size, index } = COMPONENT_OWNER.components[COMPONENT_NAME]

return /* html */`
<button ${KirejiEditor.pointAttr("point", index)}>
 <span class=icon>${kind === "get" || kind === "set" ? "✧" : (kind === "action" ? (COMPONENT_NAME.endsWith("Async") ? "⟳" : "ƒ") : "≡")}</span>
 <span class="${kind}${COMPONENT_NAME in (COMPONENT_OWNER.prototype ?? {}) ? " override" : "own"}">${COMPONENT_NAME}</span>
 ${size ? /* html */`<span class=size>${size.toLocaleString("en-US")} B</span>` : ""}
</button>`