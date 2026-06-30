const x2 = X + X, y2 = Y + Y, z2 = Z + Z
const xx = X * x2, xy = X * y2, xz = X * z2
const yy = Y * y2, yz = Y * z2, zz = Z * z2
const wx = W * x2, wy = W * y2, wz = W * z2

return Matrix[4](
 1 - (yy + zz), xy + wz, xz - wy, 0,
 xy - wz, 1 - (xx + zz), yz + wx, 0,
 xz + wy, yz - wx, 1 - (xx + yy), 0,
 0, 0, 0, 1
)