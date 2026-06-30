if (Debug.arm === Debug.showDebug)
 Q(`#${thisGLTFGame.domains.join("_")}>canvas`).after((() => {
  const offscreen = document.createElement("div")
  offscreen.innerHTML = thisGLTFGame.levels.arm["part.html"]
  return offscreen.querySelector("world-")
 })())

else Q(`#${thisGLTFGame.domains.join("_")} world-`).remove()