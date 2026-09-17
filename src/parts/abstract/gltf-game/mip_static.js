
const sampler = Graphics.device.createSampler({ minFilter: 'linear', magFilter: 'linear' })
const pipelineByFormat = new Map()

return TEXTURE => {

 if (TEXTURE.isMipped || TEXTURE.mipLevelCount <= 1) return
 TEXTURE.isMipped = true

 const pipeline = (() => {
  if (!pipelineByFormat.has(TEXTURE.format)) {
   const module = Graphics.device.createShaderModule({ code: thisGLTFGame["mipmap.wgsl"] })
   pipelineByFormat.set(TEXTURE.format, Graphics.device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: {
     module,
     entryPoint: 'fs',
     targets: [{ format: TEXTURE.format }],
    },
    primitive: { topology: 'triangle-list' },
   }))
  }
  return pipelineByFormat.get(TEXTURE.format)
 })()

 const encoder = Graphics.device.createCommandEncoder({ label: 'mipmap-gen' })

 for (let mip = 1; mip < TEXTURE.mipLevelCount; mip++) {
  const pass = encoder.beginRenderPass({
   colorAttachments: [{
    view: TEXTURE.createView({ baseMipLevel: mip, mipLevelCount: 1 }),
    loadOp: 'clear',
    storeOp: 'store',
    clearValue: [0, 0, 0, 0],
   }]
  })
  pass.setPipeline(pipeline)
  pass.setBindGroup(0, Graphics.device.createBindGroup({
   layout: pipeline.getBindGroupLayout(0),
   entries: [
    { binding: 0, resource: sampler },
    { binding: 1, resource: TEXTURE.createView({ baseMipLevel: mip - 1, mipLevelCount: 1, }) },
   ]
  }))
  pass.draw(3)
  pass.end()
 }

 Graphics.device.queue.submit([encoder.finish()])
}