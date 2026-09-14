const inputField = Q("#terminal_desktop_parts .input")
let command = inputField.textContent
inputField.textContent = ""
const historyLine = document.createElement("span")
historyLine.className = "history"
historyLine.textContent = command + "\n"
inputField.before(historyLine)

const loggingCallback = (verbosity, data, method) => {
 const logLines = []
 for (const datum of data) {
  switch (true) {

   case datum instanceof Error:
    logLines.push(datum.message)
    break

   case typeof datum === "string":
   case typeof datum === "number":
   case typeof datum === "boolean":
    logLines.push("" + datum)
    break

   case typeof datum === "bigint":
    logLines.push(datum + "n")
    break

   default:
    debug({ datum })
    logLines.push("unresolved logging item")
    break
  }
 }
 const consoleLine = document.createElement("span")
 consoleLine.classList = "console method-" + method
 consoleLine.textContent = logLines.join("\n") + "\n"
 inputField.before(consoleLine)
}

const optionalWhitespace = "[\\s\\n]*"
const requiredWhitespace = "[\\s\\n]+"
const anything = "[\\s\\S\\n]*"

const shorthand = {
 cd(unresolvedHost) {
  const subject = lookup(resolveHost(unresolvedHost, Terminal.directory.subject.host))
  if (Terminal.directory.subject !== subject)
   Terminal.directory.setSubject(subject)
 },
 ls(argument) {
  const subject = Terminal.directory.subject
  switch (argument) {

   case "":
   case "parts":
    log(0, ...subject.subdomains)
    break

   case "subparts":
    log(0, ...subject.subparts.map(subpart => subpart.subdomain))
    break

   case "all":
    log(0, ...Object.keys(subject.components))
    break

   case "action":
    log(0, ...Object.keys(subject.components).map(componentName => subject.components[componentName].kind === "action"))
    break

   default:
    throw 'unsupported argument'
  }
 }
}

logAttach(loggingCallback, true)

execute: try {

 if (/^[\s\n]*backup[\s\n]*$/.test(command)) {
  log(0, "\n" + Terminal["help-backup.txt"] + "\n")
  break execute
 }

 if (/^[\s\n]*\?[\s\n]*$/.test(command)) {
  log(0, "\n" + Terminal["help-general.txt"] + "\n")
  break execute
 }

 for (const shorthandKey in shorthand) {

  // Listen for command shorthand help request.
  if (new RegExp(`^[\\s\\n]*${shorthandKey}[\\s\\n]*\\?[\\s\\n]*$`).test(command)) {
   log(0, "\n" + Terminal["help-" + shorthandKey + ".txt"] + "\n")
   break execute
  }

  // Listen for command shorthand itself.
  if (new RegExp(`^${optionalWhitespace}${shorthandKey}(${requiredWhitespace}|${optionalWhitespace}$)`).test(command)) {
   try {
    shorthand[shorthandKey](new RegExp(`^${optionalWhitespace}${shorthandKey}${optionalWhitespace}(${anything}?)${optionalWhitespace}$`).exec(command)[1] ?? "")
   } catch (e) {
    if (typeof e === "string")
     throw `${shorthandKey} - ${e}. Use "${shorthandKey}?" for help.`

    throw e
   }
   break execute
  }
 }

 const result = eval(`({
 command() {
   with(${Terminal.directory.subject.runtimeReference}) {
    // User-input terminal command.
    ${Array(...new Set(command.match(/this[A-Z]\w*/g))).map(selfReference => `const ${selfReference} = this;`).join("\n")}
    ${command}
   }
  }
 })`).command.call(Terminal.directory.subject)

} catch (e) {
 error(e)
}

logDetach(loggingCallback)

const directoryLine = document.createElement("span")
directoryLine.className = "directory"
directoryLine.textContent = `${Terminal.directory.subject.host} ~ % `
inputField.before(directoryLine)

Terminal.container.scrollTo({
 top: Terminal.container.scrollHeight,
 behavior: 'smooth'
})