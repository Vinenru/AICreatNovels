<template>
  <canvas ref="canvas" class="galaxy-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

const canvas = ref(null)
let gl = null
let program = null
let animationFrameId = null
let mousePos = { x: 0.5, y: 0.5 }
let mouseActive = 0

// 完全使用官网的配置参数
const config = ref({
  focal: [0.5, 0.5],
  rotation: [1.0, 0.0],
  starSpeed: 0.5,
  density: 1.3,
  hueShift: 140,
  disableAnimation: false,
  speed: 1.0,
  mouseInteraction: true,
  glowIntensity: 0.5,
  saturation: 0.3,
  mouseRepulsion: true,
  twinkleIntensity: 0.3,
  rotationSpeed: 0.1,
  repulsionStrength: 2.0,
  autoCenterRepulsion: 0.0,
  transparent: true
})

// 直接从官网复制的着色器代码
const vertexShader = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uStarSpeed;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uGlowIntensity;
uniform float uSaturation;
uniform bool uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationSpeed;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform bool uTransparent;

varying vec2 vUv;

#define NUM_LAYER 4.0
#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float Star(vec2 uv, float flare) {
  float d = length(uv);
  float m = (0.05 * uGlowIntensity) / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uGlowIntensity;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uGlowIntensity;
  m *= smoothstep(1.0, 0.2, d);
  return m;
}

vec3 StarLayer(vec2 uv) {
  vec3 col = vec3(0.0);

  vec2 gv = fract(uv) - 0.5; 
  vec2 id = floor(uv);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + vec2(float(x), float(y));
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uStarSpeed / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base = vec3(red, grn, blu);

      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
      hue = fract(hue + uHueShift / 360.0);
      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;
      float val = max(max(base.r, base.g), base.b);
      base = hsv2rgb(vec3(hue, sat, val));

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;

      float star = Star(gv - offset - pad, flareSize);
      vec3 color = base;

      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);
      star *= twinkle;

      col += star * size * color;
    }
  }

  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution.xy;
  vec2 uv = (vUv * uResolution.xy - focalPx) / uResolution.y;

  vec2 mouseNorm = uMouse - vec2(0.5);

  if (uAutoCenterRepulsion > 0.0) {
    vec2 centerUV = vec2(0.0, 0.0); // Center in UV space
    float centerDist = length(uv - centerUV);
    vec2 repulsion = normalize(uv - centerUV) * (uAutoCenterRepulsion / (centerDist + 0.1));
    uv += repulsion * 0.05;
  } else if (uMouseRepulsion) {
    vec2 mousePosUV = (uMouse * uResolution.xy - focalPx) / uResolution.y;
    float mouseDist = length(uv - mousePosUV);
    vec2 repulsion = normalize(uv - mousePosUV) * (uRepulsionStrength / (mouseDist + 0.1));
    uv += repulsion * 0.05 * uMouseActiveFactor;
  } else {
    vec2 mouseOffset = mouseNorm * 0.1 * uMouseActiveFactor;
    uv += mouseOffset;
  }

  float autoRotAngle = uTime * uRotationSpeed;
  mat2 autoRot = mat2(cos(autoRotAngle), -sin(autoRotAngle), sin(autoRotAngle), cos(autoRotAngle));
  uv = autoRot * uv;

  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;

  vec3 col = vec3(0.0);

  for (float i = 0.0; i < 1.0; i += 1.0 / NUM_LAYER) {
    float depth = fract(i + uStarSpeed * uSpeed);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    col += StarLayer(uv * scale + i * 453.32) * fade;
  }

  if (uTransparent) {
    float alpha = length(col);
    alpha = smoothstep(0.0, 0.3, alpha); // Enhance contrast
    alpha = min(alpha, 1.0); // Clamp to maximum 1.0
    gl_FragColor = vec4(col, alpha);
  } else {
    gl_FragColor = vec4(col, 1.0);
  }
}
`

// 初始化WebGL
const initWebGL = () => {
  if (!canvas.value) return
  
  gl = canvas.value.getContext('webgl', {
    alpha: config.value.transparent,
    premultipliedAlpha: false
  })
  
  if (!gl) {
    console.error('WebGL not supported')
    return
  }
  
  setupCanvas()
  createShaderProgram()
  setupGeometry()
  startAnimation()
}

// 设置画布尺寸
const setupCanvas = () => {
  if (!canvas.value || !gl) return
  
  const dpr = window.devicePixelRatio || 1
  const rect = canvas.value.getBoundingClientRect()
  
  canvas.value.width = rect.width * dpr
  canvas.value.height = rect.height * dpr
  
  gl.viewport(0, 0, canvas.value.width, canvas.value.height)
}

// 创建着色器程序
const createShaderProgram = () => {
  const vertexShaderObj = gl.createShader(gl.VERTEX_SHADER)
  gl.shaderSource(vertexShaderObj, vertexShader)
  gl.compileShader(vertexShaderObj)
  
  const fragmentShaderObj = gl.createShader(gl.FRAGMENT_SHADER)
  gl.shaderSource(fragmentShaderObj, fragmentShader)
  gl.compileShader(fragmentShaderObj)
  
  program = gl.createProgram()
  gl.attachShader(program, vertexShaderObj)
  gl.attachShader(program, fragmentShaderObj)
  gl.linkProgram(program)
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Shader program link failed')
    return
  }
  
  gl.useProgram(program)
  
  // 设置混合模式
  if (config.value.transparent) {
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
  } else {
    gl.clearColor(0, 0, 0, 1)
  }
}

// 设置几何体（全屏三角形）
const setupGeometry = () => {
  // 顶点数据：两个三角形组成一个矩形
  const vertices = new Float32Array([
    -1.0, -1.0, 0.0, 0.0,
     1.0, -1.0, 1.0, 0.0,
    -1.0,  1.0, 0.0, 1.0,
    -1.0,  1.0, 0.0, 1.0,
     1.0, -1.0, 1.0, 0.0,
     1.0,  1.0, 1.0, 1.0
  ])
  
  const vertexBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  
  const positionLocation = gl.getAttribLocation(program, 'position')
  const uvLocation = gl.getAttribLocation(program, 'uv')
  
  gl.enableVertexAttribArray(positionLocation)
  gl.enableVertexAttribArray(uvLocation)
  
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 16, 0)
  gl.vertexAttribPointer(uvLocation, 2, gl.FLOAT, false, 16, 8)
}

// 动画循环
let startTime = null

const animate = (timestamp) => {
  if (!gl || !program || config.value.disableAnimation) return
  
  if (!startTime) startTime = timestamp
  const currentTime = (timestamp - startTime) * 0.001
  
  // 清除画布
  gl.clear(gl.COLOR_BUFFER_BIT)
  
  // 设置uniforms
  const uniforms = {
    uTime: gl.getUniformLocation(program, 'uTime'),
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uFocal: gl.getUniformLocation(program, 'uFocal'),
    uRotation: gl.getUniformLocation(program, 'uRotation'),
    uStarSpeed: gl.getUniformLocation(program, 'uStarSpeed'),
    uDensity: gl.getUniformLocation(program, 'uDensity'),
    uHueShift: gl.getUniformLocation(program, 'uHueShift'),
    uSpeed: gl.getUniformLocation(program, 'uSpeed'),
    uMouse: gl.getUniformLocation(program, 'uMouse'),
    uGlowIntensity: gl.getUniformLocation(program, 'uGlowIntensity'),
    uSaturation: gl.getUniformLocation(program, 'uSaturation'),
    uMouseRepulsion: gl.getUniformLocation(program, 'uMouseRepulsion'),
    uTwinkleIntensity: gl.getUniformLocation(program, 'uTwinkleIntensity'),
    uRotationSpeed: gl.getUniformLocation(program, 'uRotationSpeed'),
    uRepulsionStrength: gl.getUniformLocation(program, 'uRepulsionStrength'),
    uMouseActiveFactor: gl.getUniformLocation(program, 'uMouseActiveFactor'),
    uAutoCenterRepulsion: gl.getUniformLocation(program, 'uAutoCenterRepulsion'),
    uTransparent: gl.getUniformLocation(program, 'uTransparent')
  }
  
  gl.uniform1f(uniforms.uTime, currentTime)
  gl.uniform3f(uniforms.uResolution, canvas.value.width, canvas.value.height, canvas.value.width / canvas.value.height)
  gl.uniform2fv(uniforms.uFocal, new Float32Array(config.value.focal))
  gl.uniform2fv(uniforms.uRotation, new Float32Array(config.value.rotation))
  gl.uniform1f(uniforms.uStarSpeed, config.value.starSpeed)
  gl.uniform1f(uniforms.uDensity, config.value.density)
  gl.uniform1f(uniforms.uHueShift, config.value.hueShift)
  gl.uniform1f(uniforms.uSpeed, config.value.speed)
  gl.uniform2fv(uniforms.uMouse, new Float32Array([mousePos.x, mousePos.y]))
  gl.uniform1f(uniforms.uGlowIntensity, config.value.glowIntensity)
  gl.uniform1f(uniforms.uSaturation, config.value.saturation)
  gl.uniform1i(uniforms.uMouseRepulsion, config.value.mouseRepulsion ? 1 : 0)
  gl.uniform1f(uniforms.uTwinkleIntensity, config.value.twinkleIntensity)
  gl.uniform1f(uniforms.uRotationSpeed, config.value.rotationSpeed)
  gl.uniform1f(uniforms.uRepulsionStrength, config.value.repulsionStrength)
  gl.uniform1f(uniforms.uMouseActiveFactor, mouseActive)
  gl.uniform1f(uniforms.uAutoCenterRepulsion, config.value.autoCenterRepulsion)
  gl.uniform1i(uniforms.uTransparent, config.value.transparent ? 1 : 0)
  
  // 绘制
  gl.drawArrays(gl.TRIANGLES, 0, 6)
  
  // 鼠标活性衰减
  if (mouseActive > 0) {
    mouseActive *= 0.95
    if (mouseActive < 0.01) mouseActive = 0
  }
  
  animationFrameId = requestAnimationFrame(animate)
}

const startAnimation = () => {
  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(animate)
  }
}

// 鼠标事件
const handleMouseMove = (e) => {
  if (!canvas.value || !config.value.mouseInteraction) return
  
  const rect = canvas.value.getBoundingClientRect()
  mousePos.x = (e.clientX - rect.left) / rect.width
  mousePos.y = (e.clientY - rect.top) / rect.height
  mouseActive = 1.0
}

const handleMouseLeave = () => {
  mouseActive = 0
}

// 窗口大小变化
const handleResize = () => {
  if (gl && canvas.value) {
    setupCanvas()
  }
}

// 页面可见性
const handleVisibilityChange = () => {
  if (document.hidden) {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  } else {
    startAnimation()
  }
}

onMounted(() => {
  initWebGL()
  
  if (canvas.value) {
    canvas.value.addEventListener('mousemove', handleMouseMove)
    canvas.value.addEventListener('mouseleave', handleMouseLeave)
  }
  
  window.addEventListener('resize', handleResize)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  
  if (canvas.value) {
    canvas.value.removeEventListener('mousemove', handleMouseMove)
    canvas.value.removeEventListener('mouseleave', handleMouseLeave)
  }
  
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

// 提供外部控制API
defineExpose({
  updateConfig: (newConfig) => {
    config.value = { ...config.value, ...newConfig }
  },
  getConfig: () => config.value,
  restartAnimation: () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
    }
    startTime = null
    startAnimation()
  }
})
</script>

<style scoped>
.galaxy-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  /* height: 100%;  */
  pointer-events: auto;
  
}

</style>