uniform float delta;
uniform float elapsed;

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;

void main ()
{
  // mat3 r = mat3(
  //   cos(elapsed), 0, sin(elapsed),
  //   0,            1, 0,
  //   -sin(elapsed), 0, cos(elapsed)
  // );
  // vec3 rotated = r * position;

  vec4 modelPosition = modelMatrix * vec4(position, 1.0);

  gl_Position = projectionMatrix * viewMatrix * modelPosition;

  vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

  vPosition = modelPosition.xyz;
  vUv = uv;
  vNormal = modelNormal;
}