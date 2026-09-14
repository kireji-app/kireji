// Check current tri first.
if (thisWalkable.triIndex !== -1 && thisWalkable.triContainsPoint(thisWalkable.triIndex, POINT))
 return thisWalkable.triIndex

// Check all tris. 
for (let triIndex = 0; triIndex < thisWalkable.triTable.length; triIndex++)
 if (triIndex !== thisWalkable.triIndex && thisWalkable.triContainsPoint(triIndex, POINT))
  return triIndex

// Among all triangles at the candidate XZ point, sorted by ascending surfaceY, select the one with the highest surfaceY that satisfies surfaceY <= PLAYER_REFERENCE_Y + climbThreshold.

return -1