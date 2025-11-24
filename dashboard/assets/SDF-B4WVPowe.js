import{a as m,j as n}from"./index-CcImYpjw.js";import{C as p,a as d}from"./Controls-Dud2Nu6e.js";import{r as e}from"./vendor-CTHwbxv5.js";import{V as s,C as o,F as x}from"./three.module-BbrlGYsb.js";import{L as h}from"./Lights-CKTtZWt_.js";import{u as g}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var c=`precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  vUv = uv;
  vColors = colors;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,u=`uniform vec2 uResolution;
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

  
  vec2 pos = pixelCoords;
  pos = pos * m;
  pos.y = pos.y + sin(uTime * 0.5) * 200.0;
  float s = sdfCircle(pixelCoords, 100.0);

  /* circles */
  
  
  
  

  /* line */
  float l = sdfLine(pixelCoords, vec2(-200.0, -40.0), vec2(200.0, -40.0));
  

  float box = sdBox(pos - 100.0, vec2(140.0, 100.0));
  
  
  

  /* Boolean Operation */
  
  
  

  /* soft */
  float unionGraphic = softMin(s, box, 0.05);
  vec3 unionColor = mix(green, blue, smoothstep(0.0, 1.0, softMinValue(s, box, 0.01)));
  color = mix(unionColor, color, smoothstep(0.0, 1.0, unionGraphic));
  
  
  

  gl_FragColor = vec4(color, 1.0);
}`;function b(){const r=e.useRef(null),t=e.useRef(null),a=e.useMemo(()=>({uTime:{value:0},uColor:{value:new o("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5},uFunction:{value:0},uResolution:{value:new s(window.innerWidth,window.innerHeight)}}),[]);g(l=>{r.current&&(r.current.uniforms.uTime.value=l.clock.getElapsedTime())});const{fn:i}=m("Visualizing Functions",{fn:{options:{mix:0,smoothstep:1,step:2,min:3,max:4,clamp:5,inverseLerp:6,sqrt:7,pow:8,curve:9,length:10,dot:11,abs:12,floor:13,ceil:14,round:15,fract:16,mod:17,sin:18,cos:19},value:0}});return e.useEffect(()=>{a.uFunction.value=i},[i,a]),e.useEffect(()=>{if(t.current){const f=[new o(16711680),new o(65280),new o(255),new o(16777215)].map(v=>v.toArray()).flat();t.current.geometry.setAttribute("colors",new x(f,3))}},[t]),e.useEffect(()=>{window.addEventListener("resize",()=>{a.uResolution.value=new s(window.innerWidth,window.innerHeight)})},[]),n.jsxs(n.Fragment,{children:[n.jsx(h,{}),n.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],ref:t,children:[n.jsx("planeGeometry",{args:[1,1]}),n.jsx("shaderMaterial",{ref:r,vertexShader:c,fragmentShader:u,uniforms:a,transparent:!0,depthWrite:!1},`${c}-${u}`)]}),n.jsx(p,{})]})}function V(){return n.jsxs("div",{style:{padding:24},children:[n.jsx("h2",{children:"SDF"}),n.jsx("p",{style:{color:"#667085",marginBottom:16},children:"Signed Distance Function"}),n.jsx("div",{style:{width:"84vw",height:"84vh"},children:n.jsx(d,{containerStyle:{background:"#f5f7fa"},clear:{color:"#000000",alpha:0},orthographic:!0,camera:{left:0,right:1,top:1,bottom:0,near:.1,far:2,position:[0,0,1]},children:n.jsx(b,{})})})]})}export{V as default};
