if (!thisPart.isInstance)
 throw __error(`can't attach to abstract part`)

if (typeof EVENT_TYPE !== "string")
 throw __error(`EVENT_TYPE must be a string`)

if (!(EVENT_TYPE in thisPart.callbacks))
 throw __error(`unknown event type "${EVENT_TYPE}"`)

if (!(Base.isPrototypeOf(RECEIVER)))
 throw __error(`${EVENT_TYPE} receiver must be a part`)

thisPart.callbacks[EVENT_TYPE][RECEIVER.host + ":" + CALLBACK_NAME] = [RECEIVER, CALLBACK_NAME]