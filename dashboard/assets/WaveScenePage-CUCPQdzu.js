import{a as g,j as e}from"./index-CcImYpjw.js";import{C as h,a as f}from"./Controls-Dud2Nu6e.js";import{r as u,R as v}from"./vendor-CTHwbxv5.js";import{C as t,R as p,F as w,T as F}from"./three.module-BbrlGYsb.js";import{L as j}from"./Lights-CKTtZWt_.js";import{u as C,a as T}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var E=`precision mediump float;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,q=`precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
varying vec2 vUv;

void main() {
  float w = 0.5 + 0.5 * sin((vUv.x + vUv.y) * uFreq + uTime * uSpeed);
  float a = clamp(uAmp, 0.0, 1.0);
  vec3 color = mix(vec3(0.05, 0.1, 0.2), uColor, w * a + (1.0 - a) * 0.5);
  gl_FragColor = vec4(color, 1.0);
}`;function A(){const n=u.useRef(null),r=u.useMemo(()=>({uTime:{value:0},uColor:{value:new t("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5}}),[]);C(s=>{n.current&&(n.current.uniforms.uTime.value=s.clock.getElapsedTime())});const{frequency:o,amplitude:a,speed:l,color:i}=g("Wave",{frequency:{value:r.uFreq.value,min:0,max:40,step:.1},amplitude:{value:r.uAmp.value,min:0,max:1.5,step:.01},speed:{value:r.uSpeed.value,min:0,max:5,step:.01},color:{value:`#${r.uColor.value.getHexString()}`}});return v.useEffect(()=>{r.uFreq.value=o},[o,r]),v.useEffect(()=>{r.uAmp.value=a},[a,r]),v.useEffect(()=>{r.uSpeed.value=l},[l,r]),v.useEffect(()=>{r.uColor.value.set(i)},[i,r]),e.jsxs(e.Fragment,{children:[e.jsx(j,{}),e.jsxs("mesh",{rotation:[-.4,0,0],children:[e.jsx("planeGeometry",{args:[2.5,2.5,64,64]}),e.jsx("shaderMaterial",{ref:n,vertexShader:E,fragmentShader:q,uniforms:r})]}),e.jsx(h,{})]})}var d=`precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  vUv = uv;
  vColors = colors;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,x=`precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
uniform sampler2D uTexture;
varying vec2 vUv;
varying vec3 vColors;

void main() {
  vec4 t = texture2D(uTexture, vec2(vUv.x * 2.0, vUv.y));
  gl_FragColor = t * vec4(0.0, 0.0, 1.0, 1.0) + t;
}`;function R(){const n=T(F,"/dashboard/textures/test.jpg");n.wrapS=p,n.wrapT=p;const r=u.useRef(null),o=u.useRef(null),a=u.useMemo(()=>({uTime:{value:0},uColor:{value:new t("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5},uTexture:{value:n}}),[]);C(c=>{r.current&&(r.current.uniforms.uTime.value=c.clock.getElapsedTime())});const{frequency:l,amplitude:i,speed:s,color:m}=g("Texture",{frequency:{value:a.uFreq.value,min:0,max:40,step:.1},amplitude:{value:a.uAmp.value,min:0,max:1.5,step:.01},speed:{value:a.uSpeed.value,min:0,max:5,step:.01},color:{value:`#${a.uColor.value.getHexString()}`}});return u.useEffect(()=>{a.uFreq.value=l},[l,a]),u.useEffect(()=>{a.uAmp.value=i},[i,a]),u.useEffect(()=>{a.uSpeed.value=s},[s,a]),u.useEffect(()=>{a.uColor.value.set(m)},[m,a]),u.useEffect(()=>{if(o.current){const y=[new t(16711680),new t(65280),new t(255),new t(16777215)].map(S=>S.toArray()).flat();o.current.geometry.setAttribute("colors",new w(y,3))}},[o]),e.jsxs(e.Fragment,{children:[e.jsx(j,{}),e.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],ref:o,children:[e.jsx("planeGeometry",{args:[1,1]}),e.jsx("shaderMaterial",{ref:r,vertexShader:d,fragmentShader:x,uniforms:a,transparent:!0,depthWrite:!1},`${d}-${x}`)]}),e.jsx(h,{})]})}function P(){return e.jsxs("div",{style:{padding:24},children:[e.jsx("h2",{children:"Wave Scene"}),e.jsx("p",{style:{color:"#667085",marginBottom:16},children:"以自定义 Shader 渲染的波纹平面示例。"}),e.jsx("div",{children:e.jsxs("div",{style:{width:"96vw",height:"82vh"},children:[e.jsx(f,{clear:{color:"#0b0f16",alpha:1},children:e.jsx(A,{})}),e.jsx(f,{children:e.jsx(R,{})})]})})]})}export{P as default};
