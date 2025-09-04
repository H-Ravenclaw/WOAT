uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);
vec3 green = vec3(0.4, 0.8, 0.5);

/* ---------- ~~~~ || _ || ~~~~ ---------- */

float inverseLerp (float currentValue, float minValue, float maxValue)
{
  return (currentValue - minValue) / (maxValue - minValue);
}
float remap (float v, float inMin, float inMax, float outMin, float outMax)
{
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}
float opUnion (float d1, float d2)
{
  return min(d1, d2);
}
float opIntersection (float d1, float d2)
{
  return max(d1, d2);
}
float opSubtraction (float d1, float d2)
{
  return max(-d1, d2);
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

/* ---------- ~~~~ || _ || ~~~~ ---------- */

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

/* ---------- ~~~~ || _ || ~~~~ ---------- */

mat2 rotate2D (float radian)
{
  float s = sin(radian);
  float c = cos(radian);
  return mat2(vec2(c, s), vec2(-s, c));
}

/* ---------- ~~~~ || _ || ~~~~ ---------- */

vec3 drawBackground ()
{
  return mix(vec3(0.42, 0.58, 0.75), vec3(0.36, 0.46, 0.82), pow(vUv.x * vUv.y, 0.5));
}
void main () {
  vec2 pixelCoords = (vUv - 0.5) * uResolution;
  vec3 color = vec3(0.0);

  color = drawBackground();

  gl_FragColor = vec4(color, 1.0);
}