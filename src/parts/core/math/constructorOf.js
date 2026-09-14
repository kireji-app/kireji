if (typeof NUMBER === "bigint")
 return BigInt

if (typeof NUMBER === "number")
 return Number

throw __error(`non-numeric input types are not supported`)