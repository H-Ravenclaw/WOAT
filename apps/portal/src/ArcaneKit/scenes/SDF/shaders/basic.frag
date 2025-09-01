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

vec3 BackgroundColor () {
  float distanceFromCenter = length(abs(vUv - 0.5));
  float vignette = 1.0 - distanceFromCenter;
  vignette = smoothstep(0.0, 0.7, vignette);
  vignette = remap(vignette, 0.0, 1.0, 0.3, 1.0);
  return vec3(vignette);
}
float drawGrid_Wasted (float interval, float width) {
  vec2 center = vUv - 0.5;
  vec2 cell = fract(center * interval);
  vec2 distanceToCellCenter = abs(cell - 0.5);
  float grid = max(distanceToCellCenter.x, distanceToCellCenter.y);
  grid = grid + 0.5;
  grid = 1.0 - grid;
  color = vec3(grid);
  return smoothstep(0.0, width, grid);
}
vec3 drawGrid (vec3 color, vec3 lineColor, float cellSpacing, float lineWidth) {
  vec2 center = vUv - 0.5;
  vec2 cells = abs(fract(center * uResolution / cellSpacing) - 0.5);
  float distanceToEdge = (0.5 - max(cells.x, cells.y)) * cellSpacing;
  float lines = smoothstep(0.0, lineWidth, distanceToEdge);
  return mix(lineColor, color, lines);
}

float sdfCircle (vec2 p, float r) {
  return length(p) - r;
}
float sdfLine (vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

void main () {
  vec2 pixelCoords = (vUv - 0.5) * uResolution;

  vec3 color = BackgroundColor();

  color = drawGrid(color, vec3(0.5), 10.0, 1.0);
  color = drawGrid(color, vec3(0.0), 100.0, 2.0);

  float s = sdfCircle(pixelCoords, 200.0);
  color = mix(vec3(0.2, 0.5, 0.9), color, step(0.0, s));

  float l = sdfLine(pixelCoords, vec2(100.0, 20.0), vec2(200.0, 40.0));
  color = mix(vec3(0.9, 0.5, 0.2), color, step(5.0, l));
  // color = vec3(l);

  gl_FragColor = vec4(color, 1.0);
}