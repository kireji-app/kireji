thisGLTFGame.loading = true

// Create new level buffers, pipeline, bind group and render pass definitions.
const gltf = thisGLTFGame.levels.arm.gltf

thisGLTFGame.renderPassDefinitions.length = 0

const existingColors = new Map()
const existingSamplers = new Map()
const existingTextures = new Map()

for (const [meshIndex, instanceMatrices] of gltf.scenes[gltf.scene ?? 0].transformsMap) {

 const mesh = gltf.meshes[meshIndex]

 if (mesh.name.startsWith("walkable_"))
  continue

 for (const primitive of mesh.primitives) {

  const vertexBufferDescriptors = []
  const indexArray = gltf.accessors[primitive.indices].data

  const vertexBuffers = []
  const shaderBuffers = []
  let shaderLocation = 0
  for (const attribute in primitive.attributes) {
   if (!(['POSITION'/*, 'NORMAL'*/, 'COLOR_0', 'TEXCOORD_0'].includes(attribute))) continue
   const accessor = gltf.accessors[primitive.attributes[attribute]]
   const buffer = Graphics.createBuffer(accessor.data)
   vertexBuffers.push(buffer)
   vertexBufferDescriptors.push({
    attributes: [{ shaderLocation, offset: 0, format: accessor.format2 }],
    arrayStride: accessor.stride,
    stepMode: 'vertex'
   })
   shaderBuffers.push(`@location(${shaderLocation}) ${attribute}: ${accessor.format}`)
   shaderLocation++
  }

  const material = primitive.material !== undefined ? gltf.materials?.[primitive.material] : undefined
  const pbr = material?.pbrMetallicRoughness ?? {}
  const textureInfo = pbr.baseColorTexture
  const baseColorFactor = pbr.baseColorFactor ?? [1, 1, 1, 1]
  const gltfTexture = gltf.textures[textureInfo?.index]
  const texture = await(async () => {

   const key = textureInfo ? gltfTexture.source : baseColorFactor.map(v => v.toFixed(4)).join(',')

   if (!existingTextures.has(key)) {

    if (!textureInfo) {
     const size = [1, 1]
     const texture = Graphics.device.createTexture({
      size,
      format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
     })
     Graphics.device.queue.writeTexture({ texture }, new Uint8Array(baseColorFactor.map(v => Math.round(v * 255))), { bytesPerRow: 4 }, size)
     existingTextures.set(key, texture)
     return texture
    }

    const image = gltf.images[gltfTexture.source]
    const blob = new Blob([image.data], { type: image.mimeType })
    const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none' })
    const texture = Graphics.device.createTexture({
     size: [bitmap.width, bitmap.height],
     mipLevelCount: 1 + Math.floor(Math.log2(Math.max(bitmap.width, bitmap.height))),
     format: 'rgba8unorm-srgb',
     usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    })
    Graphics.device.queue.copyExternalImageToTexture({ source: bitmap }, { texture }, [bitmap.width, bitmap.height])
    bitmap.close()
    existingTextures.set(gltfTexture.source, texture)
    return texture
   }

   return existingTextures.get(key)
  })()
  const sampler = (() => {
   const FILTER_MAP = {
    9728: 'nearest',
    9729: 'linear',
    9984: 'nearest',
    9985: 'linear',
    9986: 'nearest',
    9987: 'linear',
   }
   const WRAP_MAP = {
    33071: 'clamp-to-edge',
    33648: 'mirror-repeat',
    10497: 'repeat',
   }
   const MIPMAP_FILTER_MAP = {
    9728: 'nearest',
    9729: 'linear',
    9984: 'linear',
    9985: 'nearest',
    9986: 'nearest',
    9987: 'linear',
   }
   const gltfSampler = gltf.samplers[gltfTexture?.sampler]
   const samplerConfig = {
    magFilter: FILTER_MAP[gltfSampler?.magFilter] ?? 'linear',
    minFilter: FILTER_MAP[gltfSampler?.minFilter] ?? 'linear',
    addressModeU: WRAP_MAP[gltfSampler?.wrapS] ?? 'repeat',
    addressModeV: WRAP_MAP[gltfSampler?.wrapT] ?? 'repeat'
   }
   const key = JSON.stringify(samplerConfig)

   if (existingSamplers.has(key))
    return existingSamplers.get(key)

   const canMip = (gltfSampler?.minFilter ?? 9729) >= 9984
   samplerConfig.mipmapFilter = MIPMAP_FILTER_MAP[gltfSampler?.minFilter] ?? 'nearest'
   samplerConfig.maxAnisotropy = canMip && samplerConfig.magFilter === 'linear' && samplerConfig.minFilter === 'linear' && samplerConfig.mipmapFilter === 'linear' ? 16 : 1
   samplerConfig.lodMaxClamp = canMip ? 32 : 0
   const sampler = Graphics.device.createSampler(samplerConfig)
   sampler.canMip = canMip
   existingSamplers.set(key, sampler)
   return sampler

  })()

  if (sampler.canMip)
   thisGLTFGame.mip(texture)


  const hasColor = 'COLOR_0' in primitive.attributes
  const colorAccessor = hasColor ? gltf.accessors[primitive.attributes['COLOR_0']] : null
  const colorIsVec3 = colorAccessor?.format === 'vec3<f32>'
  const shaderCode = thisGLTFGame["unlit.wgsl"]
   .replace('{$0}', shaderBuffers.join(','))
   .replace('{$1}', hasColor ? '\n @location(1) color: vec3<f32>,' : '')
   .replace('{$2}', !hasColor ? '' : colorIsVec3
    ? '\n out.color = COLOR_0;'
    : '\n out.color = COLOR_0.rgb;')
   .replace('{$3}', hasColor ? 'color.rgb * in.color' : 'color.rgb')
  const module = Graphics.device.createShaderModule({ code: shaderCode })
  const pipeline = Graphics.device.createRenderPipeline({
   layout: 'auto',
   vertex: {
    module,
    entryPoint: 'v',
    buffers: vertexBufferDescriptors
   },
   fragment: {
    module,
    entryPoint: 'f',
    targets: [{
     format: Graphics.canvasSrgbFormat,
     blend: {
      color: {
       operation: 'add',
       srcFactor: 'one',
       dstFactor: 'zero'
      },
      alpha: {
       operation: 'add',
       srcFactor: 'one',
       dstFactor: 'zero'
      }
     }
    }]
   },
   primitive: {
    frontFace: 'ccw',
    cullMode: material?.doubleSided === true ? 'none' : 'back',
    topology: {
     // TODO: instead of throwing errors, perform a build-time conversion from the two unsupported modes to a compatable one.
     0: "point-list",
     1: "line-list",
     get 2() { throw "LINE-LOOP not supported by WebGPU" },
     3: "line-strip",
     4: "triangle-list",
     5: "triangle-strip",
     get 6() { throw "TRIANGLE-FAN not supported by WebGPU" },
    }[primitive.mode ?? 4]
   },
   multisample: {
    count: thisGLTFGame.camera.manifest.enableMSAA ? 4 : 1
   },
   depthStencil: {
    depthWriteEnabled: true,
    depthCompare: 'greater',
    format: 'depth32float'
   },
  })

  // ------

  const instanceData = new Float32Array(instanceMatrices.length * 16)
  instanceMatrices.forEach((m, i) => instanceData.set(m.data, i * 16))
  const instanceBuffer = Graphics.createBuffer(instanceData, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST)
  thisGLTFGame.renderPassDefinitions.push({
   name: mesh.name,
   vertexBuffers,
   pipeline,
   indexCount: indexArray.length,
   instanceCount: instanceMatrices.length,
   indexBuffer: Graphics.createBuffer(indexArray, GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST),
   bindGroup: Graphics.device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
     { binding: 0, resource: { buffer: thisGLTFGame.uniformBuffer } },
     { binding: 1, resource: texture.createView() },
     { binding: 2, resource: sampler },
     { binding: 3, resource: { buffer: instanceBuffer } },
    ]
   }),
   indexArray
  })
 }
}

thisGLTFGame.loading = false