const canvasRect = thisGLTFGame.onscreenContext.canvas.getBoundingClientRect()

const newCanvasWidth = Math.ceil(canvasRect.width / thisGLTFGame.camera.manifest.pixelRatio)
const newCanvasHeight = Math.ceil(canvasRect.height / thisGLTFGame.camera.manifest.pixelRatio)

thisGLTFGame.onscreenContext.canvas.width = thisGLTFGame.offscreenContext.canvas.width = newCanvasWidth
thisGLTFGame.onscreenContext.canvas.height = thisGLTFGame.offscreenContext.canvas.height = newCanvasHeight

thisGLTFGame.depthTexture?.destroy()
thisGLTFGame.depthTexture = Graphics.device.createTexture({
 size: [newCanvasWidth, newCanvasHeight, 1],
 usage: GPUTextureUsage.RENDER_ATTACHMENT,
 format: 'depth32float',
 dimension: '2d',
 sampleCount: thisGLTFGame.camera.manifest.enableMSAA ? 4 : 1
})

thisGLTFGame.msaaColorTexture?.destroy()
thisGLTFGame.msaaColorTexture = Graphics.device.createTexture({
 size: [newCanvasWidth, newCanvasHeight],
 format: Graphics.canvasFormat,
 viewFormats: [Graphics.canvasSrgbFormat],
 sampleCount: thisGLTFGame.camera.manifest.enableMSAA ? 4 : 1,
 usage: GPUTextureUsage.RENDER_ATTACHMENT
})