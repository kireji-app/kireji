if (typeof thisPart.cardinality !== "bigint" || thisPart.cardinality <= 0)
 throw __error(`invalid cardinality: ${thisPart.cardinality}`)