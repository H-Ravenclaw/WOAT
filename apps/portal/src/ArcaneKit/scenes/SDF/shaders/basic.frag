uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);

float inverseLerp (float currentValue, float minValue, float maxValue) {
  return (currentValue - minValue) / (maxValue - minValue);
}
float remap (float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}

float drawnGrid (float interval, float width) {
  vec2 center = vUv - 0.5;
  vec2 cell = fract(center * interval);
  vec2 distanceToCellCenter = abs(cell - 0.5);
  float grid = max(distanceToCellCenter.x, distanceToCellCenter.y);
  grid = grid + 0.5;
  grid = 1.0 - grid;
  color = vec3(grid);
  return smoothstep(0.0, width, grid);
}

void main () {
  vec3 color = vec3(0.0);
  // Light background base

  vec3 sublineColor = vec3(0.6, 0.6, 0.6);
  float subgrid = drawnGrid(80.0, 0.1);
  float grid = drawnGrid(10.0, 0.02);
  color = mix(sublineColor, white, subgrid);
  color = mix(vec3(0.0), color, grid);

  vec2 circle = abs(vUv - 0.5);
  circle = vec2(pow(circle.x, 2.0), pow(circle.y, 2.0));
  color = mix(color, vec3(0.5), circle.x);
  color = mix(color, vec3(0.5), circle.y);

  float d = length(abs(vUv - 0.5));
  color = vec3(d);
  // color = vec3(circle, 0.0);
  gl_FragColor = vec4(color, 1.0);
}