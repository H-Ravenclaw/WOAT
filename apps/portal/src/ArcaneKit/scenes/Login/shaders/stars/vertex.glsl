// uniform mat4 modelMatrix;
// uniform mat4 viewMatrix;
// uniform mat4 projectionMatrix;

// attribute vec3 position;
// attribute vec2 uv;
// attribute vec3 normal;

varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{
  /* Position */
  vec3 localPosition = position;
  localPosition += position * sin(position.x);
  vec4 modelPosition = modelMatrix * vec4(localPosition, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelPosition;

  /* Model normal */
  vec3 worldNormal = normalize(mat3(modelMatrix) * normal);
  // vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

  /* Varyings */
  vPosition = modelPosition.xyz;
  vNormal = worldNormal;
}