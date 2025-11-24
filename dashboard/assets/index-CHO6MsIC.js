import{a as s,j as n}from"./index-CcImYpjw.js";import{C as v,a as c}from"./Controls-Dud2Nu6e.js";import{r as o}from"./vendor-CTHwbxv5.js";import{V as u}from"./three.module-BbrlGYsb.js";import{L as f}from"./Lights-CKTtZWt_.js";import{u as m}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var a=`precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  vUv = uv;
  vColors = colors;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,r=`uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 purple = vec3(0.580, 0.015, 0.839);

float internal = 80.0;

float inverseLerp (float currentValue, float minValue, float maxValue) {
  return (currentValue - minValue) / (maxValue - minValue);
}
float remap (float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t); 
}

void main () {
  
  /*
  | 0 = mix | 1 = smoothstep | 2 = step | 3 = min | 4 = max | 5 = clamp | 6 = inverseLerp |
  | 7 = sqrt | 8 = pow | 9 = vUv.x * (1.0 - vUv.x) | 10 = length | 11 = dot |
  | 12 = abs | 13 = floor | 14 = ceil | 15 = round | 16 = fract | 17 = mod | 18 = sin | 19 = cos |
  */
  
  
  float value = 0.0;
  vec2 pos = (vUv - 0.5) * uResolution / internal;
  
  if (uFunction == 0) value = mix(0.0, 1.0, vUv.x) * abs(sin(uTime));
  if (uFunction == 1) value = smoothstep(0.0, 1.0, vUv.x) * remap(sin(uTime), -1.0, 1.0, 0.0, 1.0);
  
  if (uFunction == 2) value = step(0.5, vUv.x);
  if (uFunction == 3) value = min(0.3, vUv.x);
  if (uFunction == 4) value = max(0.3, vUv.x);
  if (uFunction == 5) value = clamp(vUv.x, 0.3, 0.7);
  
  if (uFunction == 6) value = inverseLerp(vUv.x, 0.5, 1.0);
  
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

  
  

  

  gl_FragColor = vec4(color, 1.0);
}`;function x(){const i=o.useRef(null),e=o.useMemo(()=>({uTime:{value:0},uFunction:{value:0},uResolution:{value:new u(window.innerWidth,window.innerHeight)}}),[]);m(l=>{i.current&&(i.current.uniforms.uTime.value=l.clock.getElapsedTime())});const{fn:t}=s("Visualizing Functions",{fn:{options:{mix:0,smoothstep:1,step:2,min:3,max:4,clamp:5,inverseLerp:6,sqrt:7,pow:8,curve:9,length:10,dot:11,abs:12,floor:13,ceil:14,round:15,fract:16,mod:17,sin:18,cos:19},value:0}});return o.useEffect(()=>{e.uFunction.value=t},[t,e]),o.useEffect(()=>{window.addEventListener("resize",()=>{e.uResolution.value=new u(window.innerWidth,window.innerHeight)})},[]),n.jsxs(n.Fragment,{children:[n.jsx(f,{}),n.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],children:[n.jsx("planeGeometry",{args:[1,1]}),n.jsx("shaderMaterial",{ref:i,vertexShader:a,fragmentShader:r,uniforms:e,transparent:!0,depthWrite:!1},`${a}-${r}`)]}),n.jsx(v,{})]})}function y(){return n.jsxs("div",{style:{padding:24},children:[n.jsx("h2",{children:"Visualizing Functions"}),n.jsx("p",{style:{color:"#667085",marginBottom:16},children:"Select functions to visualizing"}),n.jsx("div",{style:{width:"95vw",height:"82vh"},children:n.jsx(c,{orthographic:!0,camera:{left:0,right:1,top:1,bottom:0,near:.1,far:10,position:[0,0,1]},children:n.jsx(x,{})})})]})}export{y as default};
