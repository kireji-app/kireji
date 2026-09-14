const targetLocation = (config.debug ? `http://${HOST}.localhost:${config.port}` : `https://${HOST}`) + RID.toPath(_.rid)
document.body.classList.add("unhydrated")

if (config.includeDesktop === "demo" || (config.debug && (config.includeDesktop === "full" || config.includeDesktop === 'local-only'))) {

 // Press the task-bar button before navigation starts.
 const instanceIndex = Windows.instances.findIndex(window => window.part.host === HOST)
 if (instanceIndex !== -1) {
  const task = document.querySelectorAll(`task-bar>button.task`)[instanceIndex]
  task.classList.add("preview-pressed", "pressed")
 }
}

location = targetLocation