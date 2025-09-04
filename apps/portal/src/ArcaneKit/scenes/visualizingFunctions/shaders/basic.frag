uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);

float internal = 80.0;

// float round(float x) {
//   return floor(x + 0.5);
// }

float inverseLerp (float currentValue, float minValue, float maxValue) {
  return (currentValue - minValue) / (maxValue - minValue);
}
float remap (float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}


void main () {
  /*
  核心要点：
  为什么图形体现的是 max 和 smoothstep 的函数图像
  - 因为图形本质是在体现 mix(0.5, 1.0, vUv.x) 和 smoothstep(0.0, 1.0, vUv.x) 这两段代码
  - 其余 abs、vUv.y - 等代码段，只是为了把线描绘出来
  */
  /*
  | 0 = mix | 1 = smoothstep | 2 = step | 3 = min | 4 = max | 5 = clamp | 6 = inverseLerp |
  | 7 = sqrt | 8 = pow | 9 = vUv.x * (1.0 - vUv.x) | 10 = length | 11 = dot |
  | 12 = abs | 13 = floor | 14 = ceil | 15 = round | 16 = fract | 17 = mod | 18 = sin | 19 = cos |
  */
  // float middleLine = smoothstep(0.0, 0.002, abs(vUv.y - 0.5));
  // color = mix(white, color, middleLine);
  float value = 0.0;
  vec2 pos = (vUv - 0.5) * uResolution / internal;
  // vec2 pos = (vUv - 0.5) * 10.0;
  if (uFunction == 0) value = mix(0.0, 1.0, vUv.x) * abs(sin(uTime));
  if (uFunction == 1) value = smoothstep(0.0, 1.0, vUv.x) * remap(sin(uTime), -1.0, 1.0, 0.0, 1.0);
  // float curve = smoothstep(0.0, 0.006, abs(mix(0.0, 2.0, vUv.y) - smoothstep(0.0, 1.0, vUv.x)));
  if (uFunction == 2) value = step(0.5, vUv.x);
  if (uFunction == 3) value = min(0.3, vUv.x);
  if (uFunction == 4) value = max(0.3, vUv.x);
  if (uFunction == 5) value = clamp(vUv.x, 0.3, 0.7);
  // if (uFunction == 6) value = inverseLerp(sin(uTime), 0.5, 1.0) * sin(uTime);
  if (uFunction == 6) value = inverseLerp(vUv.x, 0.5, 1.0);
  // if (uFunction == 7) value = sqrt(vUv.x, 4.0);
  if (uFunction == 8) value = pow(vUv.x, 4.0);
  if (uFunction == 9) value = vUv.x * (1.0 - vUv.x) * 4.0;
  if (uFunction == 10) value = length(vUv.x);
  if (uFunction == 11) value = dot(vec3(vUv.x), vec3(vUv.y));
  if (uFunction == 12) value = abs(pos.x);
  if (uFunction == 13) value = floor(pos.x);
  if (uFunction == 14) value = ceil(pos.x);
  if (uFunction == 15) value = round(pos.x);
  if (uFunction == 16) value = fract(pos.x);
  if (uFunction == 17) value = mod(pos.x, 1.5);
  if (uFunction == 18) value = sin(pos.x * 2.0);
  if (uFunction == 19) value = cos(pos.x * 4.0);
  // if (uFunction == 19) value = cos(pos.x * 2.0 + uTime * 2.0) * sin(pos.y * 2.0 + uTime * 2.0);

  float fn = 0.0;
  float y = uFunction < 12 ? vUv.y : pos.y;
  float width = uFunction < 12 ? 0.004 : 0.04;
  fn = smoothstep(0.0, width, abs(y - value));
  /*
  vec3 vector = vec3(0.0);
  if (uFunction > 19) {
    fn = smoothstep(0.0, width, abs(vec3(y) - vector));
  }
  */
  color = mix(white, vec3(0.0), fn);

  vec2 cell = abs(fract((vUv - 0.5) * uResolution / internal) - 0.5);
  float distanceToCell = max(cell.x, cell.y) + 0.5;
  color = mix(vec3(smoothstep(0.98, 1.0, distanceToCell)) * 0.8, color * 2.0, color * 2.0);

  /*
  float sy = sin(vUv.y * 100.0);
  float sx = sin(vUv.x * 100.0);
  color = vec3(sx * sy);
  */

  // float grid = smoothstep(0.0, 0.02, cell.x) * smoothstep(0.0, 0.02, cell.y);
  // color = vec3(grid);

  // color = vec3((vUv - 0.5) * uResolution / 100.0, 0.0);

  gl_FragColor = vec4(color, 1.0);
}