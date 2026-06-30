declare interface IMatrix {

 // Components.
 /** Returns the identity matrix. */
 readonly identity(): IMatrix4
 /** Returns a translation matrix for the given translation. */
 readonly translation(X: number, Y: number, Z: number): IMatrix4
 /** Returns a scaling matrix for the given scale. */
 readonly scaling(X: number, Y: number, Z: number): IMatrix4
 /** Returns a rotation matrix for the given x-axis rotation angle. */
 readonly rotationX(ANGLE: number): IMatrix4
 /** Returns a rotation matrix for the given y-axis rotation angle. */
 readonly rotationY(ANGLE: number): IMatrix4
 /** Returns a rotation matrix for the given z-axis rotation angle. */
 readonly rotationZ(ANGLE: number): IMatrix4
 /** Returns a rotation matrix for the given rotation angles. */
 readonly rotationQuaternion(X: number, Y: number, Z: number): IMatrix4
 /** Returns a perspective projection matrix for the given camera properties. */
 readonly perspective(FOV_DEGREES: number, ASPECT: number, NEAR: number, FAR: number): IMatrix4
 /** Successively multiplies the given matrices together and returns the resulting matrix. */
 readonly chain(...MATRICES): IMatrix4
 /** Converts the given column major matrix array into a row-major / row-vector  matrix. */
 readonly fromColumnMajor(MATRIX: IMatrix4): IMatrix4
 /** Composes a 4x4 transform matrix with the given transform, using scale -> rotate -> translate order. */
 readonly compose(TRANSLATION: [x: number, y: number, z: number], ROTATION: [x: number, y: number, z: number, w: number], SCALE: [x: number, y: number, z: number]): IMatrix4
 /** Creates a copy of the given matrix. */
 readonly copy<TVector extends number | Vector2 | Vector3 | Vector4>(VECTOR_OR_NUMBER: TVector): TVector

 // Properties.
 /** Creates a 4x4 matrix from the given numbers (in row-major / row-vector order). */
 readonly 4(...data: number[]): IMatrix4
}

declare interface IMatrix4 {

 constructor(...data): IMatrix4
 /** The row-major / row-vector number array representing this matrix. */
 readonly data: number[]
 /** Multiplies this matrix by the incoming other matrix and returns the result. */
 readonly multiply(other: IMatrix4): IMatrix4
}

/** A utility part for creating and manipulating row-major 4x4 matrices. */
declare const Matrix: IMatrix
type Matrix = T