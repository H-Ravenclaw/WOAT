uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);
vec3 green = vec3(0.4, 0.8, 0.5);

float inverseLerp (float currentValue, float minValue, float maxValue) {
  return (currentValue - minValue) / (maxValue - minValue);
}
float remap (float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}
// k 控制平滑程度，值越小边缘越锐利，值越大混合越柔和
float softMax (float a, float b, float k)
{
  return log(exp(k * a) + exp(k * b)) / k;
}
float softMin (float a, float b, float k)
{
  return -softMax(-a, -b, k);
}
float softMinValue (float a, float b, float k)
{
  float h = remap(a - b, -1.0 / k, 1.0 / k, 0.0, 1.0);
  return h;
}
float softMaxValue (float a, float b, float k)
{
  float h = exp(-b * k) / (exp(-a * k) + exp(-b * k));
  return h;
}

vec3 BackgroundColor () {
  float distanceFromCenter = length(abs(vUv - 0.5));
  float vignette = 1.0 - distanceFromCenter;
  vignette = smoothstep(0.0, 0.7, vignette);
  vignette = remap(vignette, 0.0, 1.0, 0.3, 1.0);
  return vec3(vignette);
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
float sdBox(in vec2 p, in vec2 b)
{
  vec2 d = abs(p)-b;
  return length(max(d,0.0)) + min(max(d.x,d.y),0.0);
}

void main () {
  mat2 m = mat2(
    vec2(cos(uTime * 0.4), sin(uTime * 0.4)),
    vec2(-sin(uTime * 0.4), cos(uTime * 0.4))
  );

  vec2 pixelCoords = (vUv - 0.5) * uResolution;

  vec3 color = BackgroundColor();

  color = drawGrid(color, vec3(0.5), 10.0, 1.0);
  color = drawGrid(color, vec3(0.0), 100.0, 2.0);

  /* transformation */
  vec2 pos = pixelCoords;
  pos = pos * m;
  pos.y = pos.y + sin(uTime * 0.5) * 200.0;
  float s = sdfCircle(pixelCoords, 100.0);

  /* circles */
  // color = mix(vec3(1.0, 1.0, 1.0), color, smoothstep(10.0, 20.0, abs(s)));
  // color = mix(vec3(0.0, 0.5, 1.0), color, smoothstep(0.0, 10.0, abs(s)));
  // color = mix(vec3(0.0, 1.0, 1.0), color, smoothstep(0.0, 3.0, abs(s)));
  // color = mix(vec3(0.2, 0.6, 0.9), color, smoothstep(-20.0, 0.0, s));

  /* line */
  float l = sdfLine(pixelCoords, vec2(-200.0, -40.0), vec2(200.0, -40.0));
  // color = mix(vec3(0.9, 0.5, 0.2), color, step(10.0, l));


  float box = sdBox(pos - 100.0, vec2(140.0, 100.0));
  // color = mix(vec3(1.0, 1.0, 0.4), color, step(20.0, box));
  // vec4 c = mix(vec4(0.0, 1.0, 0.4, 0.5), vec4(color, 1.0), step(0.0, box));
  // color = c.xyz;

  /* Boolean Operation */
  // graphic = vec3(min(box, s));
  // graphic = vec3(max(box, s));
  // graphic = vec3(max(-box, s));

  /* soft */
  float unionGraphic = softMin(s, box, 0.05);
  vec3 unionColor = mix(green, blue, smoothstep(0.0, 1.0, softMinValue(s, box, 0.01)));
  color = mix(unionColor, color, smoothstep(0.0, 1.0, unionGraphic));
  // color = mix(unionColor, color, remap(unionGraphic, -500.0, 500.0, 0.0, 1.0));
  // color = vec3(unionGraphic);
  // color = unionColor;

  gl_FragColor = vec4(color, 1.0);
}