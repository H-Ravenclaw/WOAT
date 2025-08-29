// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
// uniform mat4 projectionMatrix;

// attribute vec3 position;
// attribute vec2 uv;
// attribute vec3 normal;

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;

void main ()
{
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelPosition;

  vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;
  // vec3 worldNormal = mat3(transpose(inverse(modelMatrix))) * normal;
  // vec3 worldNormal = normalize(mat3(modelViewMatrix) * normal);
  // vec3 worldNormal = normalMatrix * normal;

  vPosition = modelPosition.xyz;
  vUv = uv;
  vNormal = modelNormal;
  // vNormal = normalize(normalMatrix * normal);
  // vNormal = worldNormal;
}