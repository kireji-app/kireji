const f = 1 / Math.tan(FOV_DEGREES * Math.PI / 180 / 2)
const nf = 1 / (NEAR - FAR)
return Matrix[4](
 f / ASPECT, 0, 0, 0,
 0, f, 0, 0,
 0, 0, FAR * nf, -1,
 0, 0, FAR * NEAR * nf, 0
)