Core.installFacets()
logEntropy(2, ...allParts)

define(_, {
 landingRID: { value: _.modelToRID(_.landingModel) },
 landingHash: { resolve() { return RID.toHash(this.landingRID) } }
})

logScope(1, "\nValidating Build", () => {
 if (environment === "node-main") {
  if (BigInt(_.modelTestDepth) > 0n) logScope(1, "\nModel To/From RID Test", log => {
   let testsPerformed = 0n
   let instanceCount = 0
   for (const part of allParts) logScope(4, `${part.host}`, log => {
    if (!part.isInstance)
     return
    instanceCount++
    const testAllRIDs = part.cardinality < BigInt(_.modelTestDepth)
    const testCount = testAllRIDs ? part.cardinality + 1n : BigInt(_.modelTestDepth)
    for (let i = 0n; i < testCount; i++) {
     testsPerformed++
     const testRID = i ? (testAllRIDs ? i - 1n : RID.random(part.cardinality)) : -1n
     log(i, i ? "Random RID\n" : "Disabled RID\n", testRID)
     log(i, i ? "Random RID to random model..." : "Disabled RID to null ...")
     const randomModel = part.modelFromRID(testRID)
     if (i === 0 && randomModel !== null)
      throw error('Disabled RID failed to return null model')
     else if (i && randomModel === null)
      throw error('Enabled RID returned null')
     log(i, i ? "Random model back to RID..." : "Null back to RID...")
     const roundTripRID = part.modelToRID(randomModel)
     log(i, "Result RID\n", roundTripRID)
     if (testRID !== roundTripRID)
      throw error("Model To/From RID Mismatch")
     log("RESULT: Passed.")
    }
   })
   log(`RESULT: All ${testsPerformed} tests across ${instanceCount} instances passed.`)
  })
  logScope(1, "Routing Test", log => {
   if (BigInt(_.modelTestDepth) > 0n) {
    let randomRIDTestCount = 0
    const randomRIDTestStartTime = Date.now()
    logScope(4, "Random Ecosystem RID Tests", log => {
     const testAllRIDs = _.cardinality <= BigInt(_.modelTestDepth)
     const testCount = testAllRIDs ? _.cardinality : BigInt(_.modelTestDepth)
     for (let i = 0n; i < testCount; i++) {
      randomRIDTestCount++
      const randomRID = testAllRIDs ? i : RID.random(_.cardinality)
      log("Random RID\n", randomRID)
      _.setRID(randomRID)
      log("Resulting RID\n", _.rid)
      if (randomRID !== _.rid)
       throw error("SetRoute Mismatch")
     }
    })
    const randomRIDTestTotalTime = Date.now() - randomRIDTestStartTime
    const averageTimePerAssignment = randomRIDTestTotalTime / randomRIDTestCount
    log(`RESULT: All ${randomRIDTestCount} random ecosystem RID tests passed.`)
    log(`RESULT: Average time to set ecosystem route ID: ${+_.verbosity >= 4 ? " (includes RID randomization and console logging overhead)" : ""}: ${averageTimePerAssignment} ms`)
   }
   const landingURL = `https://${_.defaultHost}/${_.version}/${_.landingHash}/`
   log("Landing URL: " + landingURL)
   logScope(1, "Setting route.", () => _.setRoute(landingURL))

   logScope(3, "Landing RID", log => log(_.landingRID))
   logScope(3, "Resulting RID", log => log(_.rid))

   logScope(3, "Landing Hash", log => log(_.landingHash))
   logScope(3, "Resulting Hash", log => log(RID.toHash(_.rid)))

   if (_.landingRID !== _.rid)
    throw error("SetRoute Mismatch")

   log("RESULT: Exact Match")
  })
  logScope(1, "\nIndex Fetching Tests", log => {
   if (BigInt(_.indexTestDepth) > 0n) {
    let randomRIDTestCount = 0
    const randomRIDTestStartTime = Date.now()
    logScope(4, "Random Index Tests", log => {
     const testAllRIDs = _.cardinality <= BigInt(_.indexTestDepth)
     const testCount = testAllRIDs ? _.cardinality : BigInt(_.indexTestDepth)
     for (let i = 0n; i < testCount; i++) {
      randomRIDTestCount++
      const randomRID = testAllRIDs ? i : RID.random(_.cardinality)
      log("Random RID\n", randomRID)
      _.setRID(randomRID)
      log("Resulting RID\n", _.rid)
      if (randomRID !== _.rid)
       throw error("SetRoute Mismatch")
      const result = _["part.html"]
      if (!result || typeof result !== "string")
       throw error("Landing model index fetching failed.")
      log("RESULT: Random index fetch passed.")
     }
    })
    const randomRIDTestTotalTime = Date.now() - randomRIDTestStartTime
    const averageTimePerAssignment = randomRIDTestTotalTime / randomRIDTestCount
    log(`RESULT: All ${randomRIDTestCount} random index fetching tests passed.`)
    log(`RESULT: Average time to set ecosystem route ID and fetch index: ${+_.verbosity >= 4 ? " (includes RID randomization and console logging overhead)" : ""}: ${averageTimePerAssignment} ms`)
   }

   log("Landing model index fetching test.")
   _.setRoute(`https://${_.defaultHost}/${_.version}/${_.landingHash}/`)

   const result = _["part.html"]

   if (!result || typeof result !== "string")
    throw error("Landing model index fetching failed.")

   log("RESULT: Landing model index fetched successfully.")
  })
  logScope(1, "\nSerialization Test", log => {

   // Acquire the serialized archive captured before the build started.
   const { preBuildArchive } = _

   // Delete that archive (a large string) to allow garbage collection to remove it after build.
   delete _.preBuildArchive

   // Strip down the ecosystem to its enumerable, serializable properties.
   const postBuildEnumerable = JSON.parse(serialize(_))

   // Reset any data that was changed on purpose during build.
   postBuildEnumerable.compressedMetadata = ""

   // Reserialize it.
   const postBuildArchive = serialize(postBuildEnumerable)

   // Compare and contrast the two archives.
   if (postBuildArchive !== preBuildArchive) {
    warn(`The post-hydration archive was ${postBuildArchive.length - preBuildArchive.length} bytes longer than the pre-hydration archive.`)
    const lines1 = preBuildArchive.split('\n')
    const lines2 = postBuildArchive.split('\n')
    const maxLength = Math.max(lines1.length, lines2.length)
    for (let i = 0; i < maxLength; i++) {
     const line1 = lines1[i] || ''
     const line2 = lines2[i] || ''
     if (line1 !== line2) {
      if (line2.length - line1.length === 1 && line2.at(-1) === ",")
       continue
      warn(`Found line difference between pre- and post-hydration archives.`, { lineNumber: i + 1, line1: line1, line2: line2 })
      break
     }
    }
   } else log(`RESULT: Exact match.`)
  })
 }
})