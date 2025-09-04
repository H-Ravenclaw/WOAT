precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
  vColors = colors;
}
