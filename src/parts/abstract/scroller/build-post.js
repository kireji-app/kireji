const { query } = thisScroller

if (typeof query !== "string")
 throw __error(`missing or invalid css selector ("query" component)`)