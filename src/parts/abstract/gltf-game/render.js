// Submit render pass(es) to GPU.
const { width, height } = thisGLTFGame.onscreenContext.canvas
const encoder = Graphics.device.createCommandEncoder()

const pass = encoder.beginRenderPass({
 colorAttachments: [{
  view: thisGLTFGame.camera.manifest.enableMSAA ? thisGLTFGame.msaaColorTexture.createView({ format: Graphics.canvasSrgbFormat }) : thisGLTFGame.offscreenContext.getCurrentTexture().createView({ format: Graphics.canvasSrgbFormat }),
  resolveTarget: thisGLTFGame.camera.manifest.enableMSAA ? thisGLTFGame.offscreenContext.getCurrentTexture().createView({ format: Graphics.canvasSrgbFormat }) : undefined,
  clearValue: { r: 0, g: 0, b: 0, a: 0 },
  loadOp: 'clear',
  storeOp: 'store'
 }],
 depthStencilAttachment: {
  view: thisGLTFGame.depthTexture.createView(),
  depthClearValue: 0,
  depthLoadOp: 'clear',
  depthStoreOp: 'store'
 }
})

pass.setViewport(0, 0, width, height, 0, 1)
pass.setScissorRect(0, 0, width, height)

for (const renderPassDefinition of thisGLTFGame.renderPassDefinitions) {
 pass.setPipeline(renderPassDefinition.pipeline)
 pass.setBindGroup(0, renderPassDefinition.bindGroup)
 pass.setIndexBuffer(renderPassDefinition.indexBuffer, renderPassDefinition.indexArray instanceof Uint32Array ? 'uint32' : 'uint16')
 renderPassDefinition.vertexBuffers.forEach((buffer, index) => pass.setVertexBuffer(index, buffer))
 pass.drawIndexed(renderPassDefinition.indexCount, renderPassDefinition.instanceCount)
}

pass.end()

Graphics.device.queue.submit([encoder.finish()])

// Draw to canvas.
thisGLTFGame.onscreenContext.clearRect(0, 0, width, height)
thisGLTFGame.onscreenContext.drawImage(thisGLTFGame.offscreenContext.canvas, 0, 0)