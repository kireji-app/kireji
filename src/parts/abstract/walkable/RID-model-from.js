if (RID_IN === -1n)
 return null

const model = {}

const triIndex = (() => {

 let low = 0
 let high = thisWalkable.triTable.length - 1

 while (low <= high) {

  const mid = (low + high) >>> 1
  const triData = thisWalkable.triTable[mid]
  const nextTriData = thisWalkable.triTable[mid + 1]

  if (RID_IN < triData.offset)
   high = mid - 1
  else if (nextTriData && RID_IN >= nextTriData.offset)
   low = mid + 1
  else
   return mid
 }

 // Fallback.
 return 0
})()

RID_IN -= thisWalkable.triTable[triIndex].offset

for (const row of thisWalkable.triTable[triIndex].rows) {

 if (!row)
  continue

 const rowWidth = BigInt(row.xyRange.max.x - row.xyRange.min.x + 1)

 if (RID_IN < row.offset + rowWidth) {
  model.x = row.xyRange.min.x + Number(RID_IN - row.offset)
  model.z = row.z
  // Interpolate the y position of the walkable at the given { x, y } coordinates.
  const t = (thisWalkable.position.x - row.xyRange.min.x) / Number(row.cardinality)
  model.y = row.xyRange.min.y + t * (row.xyRange.max.y - row.xyRange.min.y)
  break
 }
}

return model