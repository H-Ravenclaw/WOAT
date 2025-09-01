precision mediump float;

uniform vec3 uLightline;

varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{
  vec3 color = uLightline;

  gl_FragColor = vec4(color, 1.0);
}