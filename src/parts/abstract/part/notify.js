if (!thisPart.isInstance)
 throw __error(`can't notify from abstract part`)

if (typeof EVENT_TYPE !== "string")
 throw __error(`EVENT_TYPE must be a string`)

if (!(EVENT_TYPE in thisPart.callbacks))
 throw __error(`unknown event type "${EVENT_TYPE}"`)

for (const callbackKey in thisPart.callbacks[EVENT_TYPE]) {
 const [receiver, callbackName] = thisPart.callbacks[EVENT_TYPE][callbackKey]
 receiver[callbackName](thisPart)
}