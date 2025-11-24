import{a as m,j as n}from"./index-CcImYpjw.js";import{C as p,a as d}from"./Controls-Dud2Nu6e.js";import{r as e}from"./vendor-CTHwbxv5.js";import{V as s,C as o,F as h}from"./three.module-BbrlGYsb.js";import{L as g}from"./Lights-CKTtZWt_.js";import{u as x}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var l=`precision mediump float;

attribute vec3 colors;

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vColors;

void main() {
  vPosition = position;
  vUv = uv;
  vColors = colors;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,u=`#ifdef GL_ES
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

float map (vec3 pos) {
  return sdSphere(pos - vec3(0.0, 0.0, 5.0), 1.0);
}

vec3 RayMarch (vec3 cameraOrigin, vec3 cameraDirection) {
  vec3 pos;
  float distance = 0.0;

  for (int i = 0; i < NUM_STEPS; ++i) {
    pos = cameraOrigin + distance * cameraDirection;
    float distanceToScene = map(pos);

    
    
    if (distanceToScene < 0.001) {
      break;
    }
    distance += distanceToScene;

    
    if (distance > MAX_DIST) {
      return vec3(0.0, 0.3, 0.6);
    }

    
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
}`;function w(){const i=e.useRef(null),r=e.useRef(null),t=e.useMemo(()=>({uTime:{value:0},uColor:{value:new o("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5},uFunction:{value:0},uResolution:{value:new s(window.innerWidth,window.innerHeight)}}),[]);x(c=>{i.current&&(i.current.uniforms.uTime.value=c.clock.getElapsedTime())});const{fn:a}=m("Visualizing Functions",{fn:{options:{mix:0,smoothstep:1,step:2,min:3,max:4,clamp:5,inverseLerp:6,sqrt:7,pow:8,curve:9,length:10,dot:11,abs:12,floor:13,ceil:14,round:15,fract:16,mod:17,sin:18,cos:19},value:0}});return e.useEffect(()=>{t.uFunction.value=a},[a,t]),e.useEffect(()=>{if(r.current){const v=[new o(16711680),new o(65280),new o(255),new o(16777215)].map(f=>f.toArray()).flat();r.current.geometry.setAttribute("colors",new h(v,3))}},[r]),e.useEffect(()=>{window.addEventListener("resize",()=>{t.uResolution.value=new s(window.innerWidth,window.innerHeight)})},[]),n.jsxs(n.Fragment,{children:[n.jsx(g,{}),n.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],ref:r,children:[n.jsx("planeGeometry",{args:[1,1]}),n.jsx("shaderMaterial",{ref:i,vertexShader:l,fragmentShader:u,uniforms:t,transparent:!0,depthWrite:!1},`${l}-${u}`)]}),n.jsx(p,{})]})}function E(){return n.jsx("div",{style:{width:"100vw",height:"100vh"},children:n.jsx(d,{containerStyle:{background:"#f5f7fa"},clear:{color:"#000000",alpha:0},orthographic:!0,camera:{left:0,right:1,top:1,bottom:0,near:.1,far:2,position:[0,0,1]},children:n.jsx(w,{})})})}export{E as default};
