const {
 manifest: {
  near,
  far,
  fov,
  height
 },
 model: rotation,
 [".."]: {
  levels: {
   arm: {
    model: position
   }
  },
  onscreenContext: {
   canvas: {
    width: canvasWidth,
    height: canvasHeight
   }
  }
 }
} = thisGLTFGameCamera

return new Float32Array([

 // Perspective matrix.
 ...Matrix.chain(
  Matrix.translation(-position.x, -height - position.y, -position.z),
  Matrix.rotationY(rotation.y * Math.PI / 180),
  Matrix.rotationX(rotation.x * Math.PI / 180),
  Matrix.rotationZ(rotation.z * Math.PI / 180),
  Matrix.perspective(fov, canvasWidth / canvasHeight, near, far ?? Infinity)
 ).data,

 // Time.
 _.now / 1000
])