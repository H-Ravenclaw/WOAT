precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vColors;

void main() {
  vec4 t = texture2D(uTexture, vec2(vUv.x * 2.0, vUv.y));
  gl_FragColor = t * vec4(0.0, 0.0, 1.0, 1.0) + t;
}
