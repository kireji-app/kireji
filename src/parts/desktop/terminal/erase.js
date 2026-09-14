Terminal.container.querySelectorAll("#terminal_desktop_parts :nth-last-child(n + 3)").values().forEach(historyLine => {
 historyLine.remove()
})