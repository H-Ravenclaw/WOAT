precision mediump float;

uniform vec3 uPlanecolor;

varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{
  vec3 color = uPlanecolor;

  gl_FragColor = vec4(color, 1.0);
}