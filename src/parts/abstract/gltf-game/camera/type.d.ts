declare interface IGLTFGameCamera
 extends IMix<IGLTFGame<IPartAny>, IAngle<IGLTFGameCamera>> {

 // Subparts.
 readonly x: IAngle<IGLTFGameCamera>
 readonly y: IAngle<IGLTFGameCamera>
 readonly z: IAngle<IGLTFGameCamera>

 // Components.
 readonly buffer: Float32Array
 readonly model: Vector3
 readonly manifest: IGLTFGameCameraManifest
}

declare interface IAngle<TOwner>
 extends IPart<TOwner, null> {

 // Properties.
 readonly smooth: number
}

declare interface IGLTFGameCameraManifest
 extends IPartManifest {
 /** The furthest distance that will be rendered before clipping occurs. If this is `null`, the far distance will be infinite. */
 readonly far?: number
 /** The field of view of the camera lens. */
 readonly fov: number
 /** The nearest distance that will be rendered before clipping occurs. */
 readonly near: number
 /** The height of the camera lens from the ground. */
 readonly height: number
 /** Whether or not to enable 4x oversampling to support anti-aliasing. */
 readonly enableMSAA: boolean
 /** The width of one rendered camera pixel in HTML canvas pixels. */
 readonly pixelRatio: number
 /** Whether or not to interpolate over the rendered camera resolution does not match the resolution of the canvas on the screen. */
 readonly smoothCanvas: boolean
}

declare const thisGLTFGameCamera: IGLTFGameCamera
type GLTFGameCamera = T