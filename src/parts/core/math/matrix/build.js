class Matrix4 {

 constructor(...data) {

  if (Array.isArray(data))
   define(this, { "data": { value: data } })
  else if (data instanceof Matrix4)
   define(this, { "data": { value: data.data } })
  else throw error('unsupported argument type')

  if (this.data.length !== 16)
   throw error(`incorrect number of elements (expected 16 numbers, got ${this.data.length})`)

  for (let i = 0; i < this.data.length; i++) {
   const element = this.data[i]
   if (typeof element !== "number")
    throw error(`unexpected value of type ${typeof element} at index ${i} (expected number)`)
  }
 }

 multiply(other) {
  const a = this.data, b = other.data
  return new Matrix4(
   a[0] * b[0] + a[1] * b[4] + a[2] * b[8] + a[3] * b[12],
   a[0] * b[1] + a[1] * b[5] + a[2] * b[9] + a[3] * b[13],
   a[0] * b[2] + a[1] * b[6] + a[2] * b[10] + a[3] * b[14],
   a[0] * b[3] + a[1] * b[7] + a[2] * b[11] + a[3] * b[15],

   a[4] * b[0] + a[5] * b[4] + a[6] * b[8] + a[7] * b[12],
   a[4] * b[1] + a[5] * b[5] + a[6] * b[9] + a[7] * b[13],
   a[4] * b[2] + a[5] * b[6] + a[6] * b[10] + a[7] * b[14],
   a[4] * b[3] + a[5] * b[7] + a[6] * b[11] + a[7] * b[15],

   a[8] * b[0] + a[9] * b[4] + a[10] * b[8] + a[11] * b[12],
   a[8] * b[1] + a[9] * b[5] + a[10] * b[9] + a[11] * b[13],
   a[8] * b[2] + a[9] * b[6] + a[10] * b[10] + a[11] * b[14],
   a[8] * b[3] + a[9] * b[7] + a[10] * b[11] + a[11] * b[15],

   a[12] * b[0] + a[13] * b[4] + a[14] * b[8] + a[15] * b[12],
   a[12] * b[1] + a[13] * b[5] + a[14] * b[9] + a[15] * b[13],
   a[12] * b[2] + a[13] * b[6] + a[14] * b[10] + a[15] * b[14],
   a[12] * b[3] + a[13] * b[7] + a[14] * b[11] + a[15] * b[15],
  )
 }
}

define(Matrix, {
 4: { value(...args) { return new Matrix4(...args) } },
})