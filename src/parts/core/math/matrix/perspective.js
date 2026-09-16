const f = 1 / Math.tan(FOV_DEGREES * Math.PI / 180 / 2)

if (FAR === Infinity) {
 return Matrix[4](
  f / ASPECT, 0, 0, 0,
  0, f, 0, 0,
  0, 0, 0, -1,
  0, 0, NEAR, 0
 )
}

const nf = 1 / (FAR - NEAR)
return Matrix[4](
 f / ASPECT, 0, 0, 0,
 0, f, 0, 0,
 0, 0, NEAR * nf, -1,
 0, 0, NEAR * FAR * nf, 0
)