import{j as n}from"./index-CcImYpjw.js";import{C as m,a as p}from"./Controls-Dud2Nu6e.js";import{r as l}from"./vendor-CTHwbxv5.js";import{a as s,C as f,M as g,S as x}from"./three.module-BbrlGYsb.js";import{G as d}from"./GLTFLoader-bm6GSOm-.js";import{a as t,b as h,u as C}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";function v(e,{path:a}){const[o]=t(s,[e],r=>r.setPath(a));return o}v.preload=(e,{path:a})=>t.preload(s,[e],o=>o.setPath(a));var u=`precision mediump float;

uniform float uTime;

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vColor;
varying float vT;

float inverseLerp(float v, float minValue, float maxValue) {
  return (v - minValue) / (maxValue - minValue);
}
float remap(float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t);
}

float easeOutQuint(float x) {
  return 1.0 - pow(1.0 - x, 5.0);
}

void main() {
  vec3 localSpacePosition = position;
  
  
  

  
  
  
  
  
  
  mat3 m = mat3(
    vec3(cos(uTime), 0.0, sin(uTime)),
    vec3(0.0, 1.0, 0.0),
    vec3(-sin(uTime), 0.0, cos(uTime))
  );

  float animation = easeOutQuint(clamp(uTime - 1.0, 0.0, 1.0));
  localSpacePosition = animation * m * localSpacePosition;
  

  float t = sin(localSpacePosition.y * 8.0 * sin(uTime * 1.2));
  
  t = remap(t, -1.0, 1.0, 0.0, 0.3);
  localSpacePosition += normal * t;

  /*
  positon 和 normal 被转为世界空间坐标时，使用了不同的 w 分量
  position 需要 translation 信息
  normal 不需要 translation 信息
  为什么 w 分量代表了 translation 信息？
  */
  vPosition = (modelMatrix * vec4(localSpacePosition, 1.0)).xyz;
  vUv = uv;
  vNormal = (modelMatrix * vec4(animation * m * normal, 0.0)).xyz;
  vColor = mix(vec3(0.5, 0.0, 0.0), vec3(0.8, 0.5, 0.1), t);
  vT = t;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(localSpacePosition, 1.0);
}`,c=`precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
uniform samplerCube uSpecularMap;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vColor;
varying float vT;

float inverseLerp(float v, float minValue, float maxValue) {
  return (v - minValue) / (maxValue - minValue);
}
float remap(float v, float inMin, float inMax, float outMin, float outMax) {
  float t = inverseLerp(v, inMin, inMax);
  return mix(outMin, outMax, t);
}
vec3 linearToSRGB(vec3 value) {
  vec3 t = vec3(lessThanEqual(value.rgb, vec3(0.0031308)));
  vec3 v1 = value * 12.92;
  vec3 v2 = pow(value.xyz, vec3(0.41666)) * 1.055 - vec3(0.055);
  return mix(v2, v1, t);
}

void main() {
  vec3 basecolor = vec3(0.2, 0.4, 1.0);
  vec3 lighting = vec3(0.0, 0.0, 0.0);
  vec3 normal = normalize(vNormal);
  vec3 lightDirection = normalize(vec3(-10.0, 10.0, 1.0));
  
  vec3 viewDirection = normalize(cameraPosition - vPosition);

  
  vec3 ambient = vec3(0.5);

  
  vec3 skyColor = vec3(0.0, 0.3, 0.6);
  vec3 groundColor = vec3(0.6, 0.3, 0.1);
  float hemiMix = remap(normal.y, -1.0, 1.0, 0.0, 1.0);
  vec3 hemi = mix(groundColor, skyColor, hemiMix);

  
  vec3 lightColor = vec3(1.0, 1.0, 1.0);
  float dotproduct = max(0.0, dot(lightDirection, normal));
  vec3 diffuse = dotproduct * lightColor * 2.0;

  
  vec3 r = normalize(reflect(-lightDirection, normal));
  float phongValue = max(0.0, dot(viewDirection, r));
  phongValue = pow(phongValue, 32.0);

  
  vec3 iblCoord = normalize(reflect(-viewDirection, normal));
  vec3 iblSample = textureCube(uSpecularMap, iblCoord).xyz;
  vec3 specular = vec3(phongValue);
  specular += iblSample * 2.0;

  
  float fresnel = 1.0 - max(0.0, dot(viewDirection, normal));
  fresnel = pow(fresnel, 2.0);
  specular *= fresnel;

  /*
  fragment shader outputs in sRGB space color，
  Three.js expects fragment shader to output in sRGB，Three.js won't transform them anymore.

  Loads a picture, samples from it and outputs to fragment shader，everything is fine.
  Doing physics-style calculations, is using linear color space.
  Mixing color spaces leads things won't look as good as they could.

  Fix step:
  1. If mixing physics-style calculations with textures is necessery, convert textures to linear color space.
  2. Do all calculations in linear color space.
  3. Convert the final result to sRGB.

  Convert linear space color to sRGB space color:
  1. Linear -> Gamma
  2. Gamma -> sRGB

  vec3 linearToGamma(vec3 value) {
    return pow(value, vec3(1.0 / 2.2));
  }
  float gammaToSRGB(float value) {
    if (value < 0.0031308) {
      return value * 12.92;
    }
    return pow(value, 0.41666) * 1.055 - 0.055;
  }
  vec3 linearToSRGB(vec3 value) {
    return vec3(gammaToSRGB(value.x), gammaToSRGB(value.y), gammaToSRGB(value.z));
  }

  vec3 toSRGB(vec3 value) {
    vec3 t = vec3(lessThanEqual(value.rgb, vec3(0.0031308)));
    vec3 v1 = value * 12.92;
    vec3 v2 = pow(value.xyz, vec3(0.41666)) * 1.055 - vec3(0.055);
    return mix(v2, v1, t);
  }
  */

  lighting = ambient * 0.5 + hemi * 0.5 + diffuse * 1.0;

  vec3 color = basecolor * lighting + vT * 0.2 + specular;
  color = linearToSRGB(color);
  

  
  
  
  

  gl_FragColor = vec4(color, 1.0);
}`;function y(){const{scene:e}=h(),a=v(["px.png","nx.png","py.png","ny.png","pz.png","nz.png"],{path:"/textures/bambanani_sunset_1024/"});e.background=a,e.environment=a;const o=t(d,"/models/Suzanne/Suzanne.gltf"),r=l.useMemo(()=>({uTime:{value:0},uColor:{value:new f("#48a6ff")},uFreq:{value:10},uAmp:{value:.5},uSpeed:{value:1.5},uSpecularMap:{value:e.background}}),[]);return l.useEffect(()=>{o.scene.traverse(i=>{i instanceof g&&(i.material=new x({vertexShader:u,fragmentShader:c,uniforms:r}))})},[o]),C(i=>{r.uTime.value=i.clock.getElapsedTime()}),n.jsxs(n.Fragment,{children:[n.jsxs("mesh",{children:[n.jsx("icosahedronGeometry",{args:[1,128]}),n.jsx("shaderMaterial",{vertexShader:u,fragmentShader:c,uniforms:r})]}),n.jsx(m,{})]})}function G(){return n.jsxs("div",{style:{padding:24},children:[n.jsx("h2",{children:"Darn Grid Shader"}),n.jsx("p",{style:{color:"#667085",marginBottom:16},children:"Darn Grid Shader"}),n.jsx("div",{style:{width:"96vw",height:"82vh"},children:n.jsx(p,{orthographic:!1,camera:{fov:75,near:.1,far:1e3,position:[0,1,4]},children:n.jsx(y,{})})})]})}export{G as default};
