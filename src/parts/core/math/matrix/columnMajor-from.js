let a

if (typeof DATA === "number")
 a = [DATA, ...REST]
else if (DATA instanceof Float32Array || Array.isArray(DATA))
 a = DATA
else
 throw __error('unsupported argument type')

return Matrix[4](
 a[0], a[4], a[8], a[12],
 a[1], a[5], a[9], a[13],
 a[2], a[6], a[10], a[14],
 a[3], a[7], a[11], a[15]
)