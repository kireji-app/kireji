return Matrix.scaling(...SCALE)
 .multiply(Matrix.rotationQuaternion(...ROTATION))
 .multiply(Matrix.translation(...TRANSLATION))