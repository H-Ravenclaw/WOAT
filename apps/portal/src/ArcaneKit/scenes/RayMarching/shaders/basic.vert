precision mediump float;

attribute vec3 colors;

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vColors;

void main() {
  vPosition = position;
  vUv = uv;
  vColors = colors;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
