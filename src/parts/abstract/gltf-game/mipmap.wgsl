@group(0) @binding(0) var srcSampler: sampler;
@group(0) @binding(1) var srcTexture: texture_2d<f32>;

struct VSOut {
 @builtin(position) position: vec4f,
 @location(0) uv: vec2f,
};

@vertex
fn vs(@builtin(vertex_index) idx: u32) -> VSOut {
 
 // Full-screen triangle
 var pos = array<vec2f, 3>(
  vec2f(-1.0, -1.0),
  vec2f( 3.0, -1.0),
  vec2f(-1.0,  3.0)
 );

 var uv = array<vec2f, 3>(
  vec2f(0.0, 1.0),
  vec2f(2.0, 1.0),
  vec2f(0.0, -1.0)
 );

 var out: VSOut;
 out.position = vec4f(pos[idx], 0.0, 1.0);
 out.uv = uv[idx];
 return out;
}

@fragment
fn fs(in: VSOut) -> @location(0) vec4f {
 return textureSample(srcTexture, srcSampler, in.uv);
}