varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;

uniform float delta;
uniform float elapsed;

float random2D (vec2 st)
{
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main ()
{
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);

  gl_Position = projectionMatrix * viewMatrix * modelPosition ;

  vPosition = modelPosition.xyz;
  vNormal = mat3(modelMatrix) * normal;
  vUv = uv;
}