#ifdef GL_ES
precision mediump float;
#endif

uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;

varying vec3 vPosition;
varying vec2 vUv;

const int NUM_STEPS = 256;
const float MAX_DIST = 1000.0;
const vec3 white = vec3(1.0, 1.0, 1.0);
const vec3 blue = vec3(0.082, 0.482, 0.784);
const vec3 purple = vec3(0.580, 0.015, 0.839);
const vec3 green = vec3(0.4, 0.8, 0.5);

float inverseLerp(float currentValue, float minValue, float maxValue) {
  return (currentValue - minValue) / (maxValue - minValue);
}

float remap(float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}

/* ---------- ~~~~~~~~  ---------- ~~~~~~~~  ---------- */

float SDFSphere(vec2 coordinate, vec2 center, float radius) {
  return distance(coordinate, center) - radius;
}

float SDFscene(vec2 coordinate) {
  return SDFSphere(coordinate, vec2(0.0, 0.0), 0.5);
}

/* ---------- ~~~~~~~~  ---------- ~~~~~~~~  ---------- */
float sdSphere( vec3 p, float s )
{
  return length(p)-s;
}

// calculates the overall SDF for the entire scene
float map (vec3 pos) {
  return sdSphere(pos - vec3(0.0, 0.0, 5.0), 1.0);
}
// Performs sphere tracing for the scene
vec3 RayMarch (vec3 cameraOrigin, vec3 cameraDirection) {
  vec3 pos;
  float distance = 0.0;

  for (int i = 0; i < NUM_STEPS; ++i) {
    pos = cameraOrigin + distance * cameraDirection;
    float distanceToScene = map(pos);

    // Case 1: distanceToScene < 0, intersected scene
    // BREAK
    if (distanceToScene < 0.001) {
      break;
    }
    distance += distanceToScene;

    // Case 2: dist > MAX_DIST, out of the scene entirely
    if (distance > MAX_DIST) {
      return vec3(0.0, 0.3, 0.6);
    }

    // Case 3: Loop around, in reality, do nothing.
  }

  return vec3(1.0);
}

/* ---------- ~~~~~~~~  ---------- ~~~~~~~~  ---------- */

void main() {
  vec3 viewDirection = normalize(cameraPosition - vPosition);

  vec2 pixelCoords = (vUv - 0.5) * uResolution;

  vec3 rayDirection = normalize(vec3(pixelCoords * 2.0 / uResolution.y, 1.0));
  vec3 rayOrigin = vec3(0.0);
  vec3 color = RayMarch(rayOrigin, rayDirection);
  gl_FragColor = vec4(color, 1.0);
}