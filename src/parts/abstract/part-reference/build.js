define(thisPartReference, {
 cardinality: {
  resolve() {
   return BigInt(allParts.length)
  }
 }
})