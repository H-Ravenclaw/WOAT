import{a as m,j as n}from"./index-CcImYpjw.js";import{C as d,a as p}from"./Controls-Dud2Nu6e.js";import{r as e}from"./vendor-CTHwbxv5.js";import{V as u,C as o,F as x}from"./three.module-BbrlGYsb.js";import{L as h}from"./Lights-CKTtZWt_.js";import{u as b}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var s=`precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
  vColors = colors;
}`,f=`uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);
vec3 green = vec3(0.4, 0.8, 0.5);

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
}`;function g(){const r=e.useRef(null),t=e.useRef(null),a=e.useMemo(()=>({uTime:{value:0},uColor:{value:new o("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5},uFunction:{value:0},uResolution:{value:new u(window.innerWidth,window.innerHeight)}}),[]);b(i=>{r.current&&(r.current.uniforms.uTime.value=i.clock.getElapsedTime())});const{fn:l}=m("Visualizing Functions",{fn:{options:{mix:0,smoothstep:1,step:2,min:3,max:4,clamp:5,inverseLerp:6,sqrt:7,pow:8,curve:9,length:10,dot:11,abs:12,floor:13,ceil:14,round:15,fract:16,mod:17,sin:18,cos:19},value:0}});return e.useEffect(()=>{a.uFunction.value=l},[l,a]),e.useEffect(()=>{if(t.current){const c=[new o(16711680),new o(65280),new o(255),new o(16777215)].map(v=>v.toArray()).flat();t.current.geometry.setAttribute("colors",new x(c,3))}},[t]),e.useEffect(()=>{window.addEventListener("resize",()=>{a.uResolution.value=new u(window.innerWidth,window.innerHeight)})},[]),n.jsxs(n.Fragment,{children:[n.jsx(h,{}),n.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],ref:t,children:[n.jsx("planeGeometry",{args:[1,1]}),n.jsx("shaderMaterial",{ref:r,vertexShader:s,fragmentShader:f,uniforms:a,transparent:!0,depthWrite:!1},`${s}-${f}`)]}),n.jsx(d,{})]})}function y(){return n.jsx("div",{style:{width:"100vw",height:"100vh"},children:n.jsx(p,{containerStyle:{background:"#f5f7fa"},clear:{color:"#000000",alpha:0},orthographic:!0,camera:{left:0,right:1,top:1,bottom:0,near:.1,far:2,position:[0,0,1]},children:n.jsx(g,{})})})}export{y as default};
