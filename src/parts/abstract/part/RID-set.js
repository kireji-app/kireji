if (DELTA)
 RID_IN = (RID_IN + thisPart.rid) % thisPart.cardinality

thisPart.distributeRID(RID_IN, SKIP_RUNTIME_STATE_DISTRIBUTION)
thisPart[".."]?.collectRID([thisPart])

if (environment === "client") {
 if (!Client.hydrated) {

  if (thisPart !== _ || _.initialized)
   throw error(`attempt to set the ecosystem RID from another part or more than once during hydration`)

  _.distributeHydrateView()
 } else {
  thisPart.distributeRemoveView()
  thisPart[".."]?.collectRemoveView()

  thisPart[".."]?.collectAddView()
  thisPart.distributeAddView()

  thisPart[".."]?.collectUpdateView()
  thisPart.distributeUpdateView()
 }
}

thisPart.distributeClean()
thisPart[".."]?.collectClean()

if (!_.initialized)
 define(_, { initialized: { value: true } })