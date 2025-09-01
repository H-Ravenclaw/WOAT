// uniform vec3 cameraPosition;
#define PI 3.14159265358979323846

uniform float delta;
uniform float elapsed;

float screenWidth = 1000.0;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;

float sdSphere (vec3 p, float s)
{
  return length(p) - s;
}

void main ()
{
  /* normal */
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = - 1.0 *  normal;

  vec3 viewDirection = normalize(vPosition - cameraPosition);
  float fresnel = dot(viewDirection, normal) + 1.0;
  fresnel = pow(fresnel, 1.0);

  vec3 color = vec3(0.0, 0.2, 0.6);
  color = vec3(color * fresnel + 0.3);
  gl_FragColor = vec4(color, fresnel);

}