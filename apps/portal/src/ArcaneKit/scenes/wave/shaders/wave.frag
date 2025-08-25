precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
varying vec2 vUv;

void main() {
  float w = 0.5 + 0.5 * sin((vUv.x + vUv.y) * uFreq + uTime * uSpeed);
  float a = clamp(uAmp, 0.0, 1.0);
  vec3 color = mix(vec3(0.05, 0.1, 0.2), uColor, w * a + (1.0 - a) * 0.5);
  gl_FragColor = vec4(color, 1.0);
}
