const adapter = await navigator.gpu.requestAdapter()
const device = await adapter.requestDevice()

define(Graphics, {
 device: { value: device },
 adapter: { value: adapter },
 canvasFormat: { value: navigator.gpu.getPreferredCanvasFormat() },
 canvasSrgbFormat: { resolve() { return this.canvasFormat + '-srgb' } }
})