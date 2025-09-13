import{j as e,u as S,b as N,c as C}from"./index-916WqXCc.js";import{r as a}from"./vendor-CTHwbxv5.js";import{a as f,T as w,e as A,U as j,f as M,V as P,C as D,u as T,B as F,g as U,h as z,O as _}from"./OrbitControls-DRJ50srw.js";import{L as b}from"./Lights-DeoYvXBi.js";import{a as L,C as R}from"./Controls-DnUHUviR.js";import"./router-BrOquQnc.js";var E=`varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;

void main ()
{
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelPosition;

  vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;
  
  
  

  vPosition = modelPosition.xyz;
  vUv = uv;
  vNormal = modelNormal;
  
  
}`,B=`precision mediump float;

uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform sampler2D uSpecularCloudsTexture;
uniform vec3 uSunDirection;
uniform vec3 uAtmosphereDayColor;
uniform vec3 uAtmosphereTwilightColor;
uniform float elapsedTime;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;

void main ()
{
  vec3 viewDirection = normalize(vPosition - cameraPosition);
  vec3 normal = normalize(vNormal);
  vec3 color = vec3(0.0);

  
  float sunOrientation = dot(uSunDirection, normal);

  /* Day / Night Color */
  
  float dayMix = smoothstep(- 0.25, 0.5, sunOrientation);
  vec3 dayColor = texture(uDayTexture, vUv).rgb;
  vec3 nightColor = texture(uNightTexture, vUv).rgb;
  color = mix(nightColor, dayColor * 1.0, dayMix);

  /* Specular Coluds Color */
  vec2 specularCloudsColor = texture(uSpecularCloudsTexture, vUv).rg;

  /* Clouds */
  float cloudsMix = smoothstep(0.5, 1.0, specularCloudsColor.g);
  cloudsMix *= dayMix;
  color = mix(color, vec3(1.0), cloudsMix);

  /* Fresnel */
  float fresnel = dot(viewDirection, normal) + 1.0;
  fresnel = pow(fresnel, 2.0);

  /* Atmosphere */
  float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
  vec3 atmosphereColor = mix(uAtmosphereTwilightColor, uAtmosphereDayColor, atmosphereDayMix);
  color = mix(color, atmosphereColor, fresnel * atmosphereDayMix);

  /* Specular */
  vec3 reflection = reflect(- uSunDirection, normal);
  float specular = - dot(reflection, viewDirection);
  specular = max(specular, 0.0);
  specular = pow(specular, 32.0);
  specular *= specularCloudsColor.r;
  vec3 specularColor = mix(vec3(1.0), atmosphereColor, fresnel);
  color += specular * specularColor;

  /* Final Color */
  
  
  gl_FragColor = vec4(color, 1.0);

  /* 验证法线方向 */
  
  
  
  
  

  #include <tonemapping_fragment>
  
}`,O=`varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{
  
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelPosition;

  /* Model normal */
  
  vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

  /* Varyings */
  vPosition = modelPosition.xyz;
  vNormal = modelNormal;
}`,k=`precision mediump float;

uniform vec3 uSunDirection;
uniform vec3 uAtmosphereDayColor;
uniform vec3 uAtmosphereTwilightColor;

varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{
  vec3 viewDirection = normalize(vPosition - cameraPosition);
  vec3 normal = normalize(vNormal);
  vec3 color = vec3(0.0);

  
  float sunOrientation = dot(uSunDirection, normal);

  /* Atmosphere */
  float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
  vec3 atmosphereColor = mix(uAtmosphereTwilightColor, uAtmosphereDayColor, atmosphereDayMix);
  color = mix(color, atmosphereColor, atmosphereDayMix);
  color += atmosphereColor;

  /* Alpha */
  float edgeAlpha = dot(viewDirection, normal);
  edgeAlpha = smoothstep(0.0, 0.5, edgeAlpha);
  float dayAlpha = smoothstep(-0.5, 0.0, sunOrientation);
  float alpha = edgeAlpha * dayAlpha;

  /* Final Color */
  
  gl_FragColor = vec4(color, alpha);

  #include <tonemapping_fragment>
  
}`;function I(){const l=f(w,"/textures/earth/day.jpg"),t=f(w,"/textures/earth/night.jpg"),s=f(w,"/textures/earth/specularClouds.jpg");l.anisotropy=8,t.anisotropy=8,s.anisotropy=8;const n=Math.PI*.4,r=-1.5,i="#00aaff",u="#ff6600",h=a.useRef(null),d=a.useRef(null),p=a.useRef(null),v=[0,0,0],x=a.useMemo(()=>new A(1,64,64),[]),m=a.useRef({resolution:{value:new P(window.innerWidth,window.innerHeight)},delta:{value:0},elapsedTime:{value:0},uSunDirection:{value:new M(0,0,1)},uAtmosphereDayColor:new j(new D(i)),uAtmosphereTwilightColor:new j(new D(u)),toneMappingExposure:{value:1},uDayTexture:{value:l},uNightTexture:{value:t},uSpecularCloudsTexture:{value:s}}).current,g=()=>{const o=new U(1,n,r),c=new M().setFromSpherical(o);p.current&&p.current.position.copy(c).multiplyScalar(1.8),m.uSunDirection.value.copy(c)};return a.useEffect(()=>{g()},[n,r,l,t,s]),T((o,c)=>{m.delta.value=c,m.elapsedTime.value=o.clock.getElapsedTime(),m.uAtmosphereDayColor.value.set(i),m.uAtmosphereTwilightColor.value.set(u),d.current&&(d.current.rotation.y+=c*.12)}),e.jsxs(e.Fragment,{children:[e.jsx("mesh",{geometry:x,ref:d,position:v,children:e.jsx("shaderMaterial",{vertexShader:E,fragmentShader:B,uniforms:m,ref:h})}),e.jsxs("mesh",{position:v,scale:1.04,children:[e.jsx("primitive",{object:x}),e.jsx("shaderMaterial",{vertexShader:O,fragmentShader:k,side:F,transparent:!0,uniforms:m})]})]})}function $(){const t=a.useMemo(()=>{const s=[];for(let n=0;n<5e3;n++){const r=80+Math.random()*20,i=Math.random()*Math.PI*2,u=Math.acos(2*Math.random()-1);s.push(r*Math.sin(u)*Math.cos(i),r*Math.sin(u)*Math.sin(i),r*Math.cos(u))}return new Float32Array(s)},[]);return e.jsx(e.Fragment,{children:e.jsxs("points",{children:[e.jsx("bufferGeometry",{children:e.jsx("bufferAttribute",{attach:"attributes-position",args:[t,3]})}),e.jsx("pointsMaterial",{color:"white",size:.3,sizeAttenuation:!0})]})})}function H(){return e.jsxs(e.Fragment,{children:[e.jsx(b,{}),e.jsx(I,{}),e.jsx($,{}),e.jsx(R,{})]})}function V(){return e.jsx(e.Fragment,{children:e.jsx("div",{style:{width:"100vw",height:"100vh"},children:e.jsxs(L,{gl:{alpha:!0,toneMapping:z},shadows:!0,orthographic:!1,camera:{fov:75,near:.1,far:200,position:[0,0,2]},clear:{color:"#000000",alpha:0},children:[e.jsx(_,{makeDefault:!0,minDistance:1.4,maxDistance:4,target:[0,0,0],enablePan:!1}),e.jsx(H,{})]})})})}function G(){return e.jsx(e.Fragment,{children:e.jsx("div",{className:"spotlight",children:e.jsx("div",{className:"box",children:e.jsx("div",{className:"login",children:e.jsx("div",{className:"loginBx",children:"ADAF维仪利诚"})})})})})}function W({onSuccess:l}){const t="气象数据监测云平台",[s,n]=a.useState(""),[r,i]=a.useState(""),[u,h]=a.useState(""),[d,p]=a.useState(!1),v=S(o=>o.login);function x(o){n(o.target.value)}function m(o){i(o.target.value)}function g(){if(!s)return h("请输入用户名"),!1;if(!r)return h("请输入密码"),!1;p(!0),h(""),N({username:s,password:r}).then(o=>{const c=o==null?void 0:o.access_token,y=o==null?void 0:o.user;c&&v(y,c),l==null||l(y,c)}).catch(o=>{const c=(o==null?void 0:o.message)||"登录失败，请稍后重试";h(c)}).finally(()=>p(!1))}return e.jsx(e.Fragment,{children:e.jsxs("div",{className:"login_ui",children:[e.jsx("div",{className:"title",children:t}),e.jsx(G,{}),e.jsx("div",{className:"login_page",children:e.jsx("div",{className:"box",children:e.jsx("div",{className:"login",children:e.jsx("div",{className:"loginBox",children:e.jsxs("div",{className:"loginContent",children:[e.jsxs("h2",{children:[e.jsx("i",{className:"fa-solid fa-microchip"}),e.jsx("span",{children:"LOGIN"}),e.jsx("i",{className:"fa-solid fa-right-to-bracket"})]}),e.jsxs("div",{className:"form",children:[e.jsx("input",{type:"text",placeholder:"用户名",value:s,onChange:x}),e.jsx("input",{type:"password",placeholder:"密码",value:r,onChange:m})]}),e.jsx("div",{className:"warning",children:u?e.jsxs("div",{className:"warningContent",children:[e.jsx("svg",{viewBox:"0 0 1024 1024",version:"1.1",xmlns:"http://www.w3.org/2000/svg",width:"200",height:"200",children:e.jsx("path",{d:"M931.616 576.992h-111.328v-19.072c0-10.848-0.608-21.44-1.696-31.904h113.12a25.6 25.6 0 0 1 25.664 25.536 25.6 25.6 0 0 1-25.76 25.44z m-183.776-214.656a304.224 304.224 0 0 0-36.704-36.224l82.304-81.728c10.112-10.08 26.528-10.08 36.64 0s10.08 26.4 0 36.352l-82.24 81.6z m21.024 503.68h59.968a25.6 25.6 0 1 1 0 51.104H195.04a25.568 25.568 0 1 1 0-51.104h59.968V560c0-140.864 115.072-255.072 256.992-255.072s256.992 114.208 256.992 255.072l-0.128 306.016z m-51.296-289.024c0-112.64-92.064-204.064-205.568-204.064-113.472 0-205.536 91.328-205.536 204.064v288.992h411.104v-288.992z m-201.056-108.608a25.856 25.856 0 0 1 36.384 0 25.376 25.376 0 0 1 0 36.128L497.056 560h92.32a25.536 25.536 0 0 1 23.584 35.52 26.24 26.24 0 0 1-6.304 26.624l-100.704 100a27.008 27.008 0 0 1-37.824 0 26.304 26.304 0 0 1 0-37.472l74.176-73.6h-90.016a24.736 24.736 0 0 1-11.936-3.296 25.408 25.408 0 0 1-20.672-6.944 25.536 25.536 0 0 1 0-36.128l96.832-96.32z m-29.92-213.216V134.752c0-14.112 11.552-25.536 25.664-25.536a25.6 25.6 0 0 1 25.664 25.536v120.416a318.016 318.016 0 0 0-25.92-1.312c-8.64 0.128-17.024 0.736-25.408 1.312z m-206.176 102.56L197.088 275.008a25.376 25.376 0 0 1 0-36 25.856 25.856 0 0 1 36.384 0l83.936 83.328a295.328 295.328 0 0 0-36.992 35.392z m-76.736 200.224v19.072H92.256c-14.208 0-25.664-11.424-25.664-25.536s11.552-25.536 25.664-25.536h113.12c-1.088 10.56-1.696 21.152-1.696 32z"})}),e.jsx("p",{children:u})]}):null}),e.jsx("button",{onClick:g,disabled:d,children:d?"登录中...":"登陆"})]})})})})}),e.jsx("div",{className:"icp",children:"© 辽ICP备2024020452号-8"}),e.jsx("div",{className:"copyright",children:"Earth maps materials from: Solar System Scope"})]})})}function Z(){const{isAuthenticated:l}=S(),t=a.useMemo(()=>"/cm",[]);a.useEffect(()=>{try{const n=new URL(window.location.href),r=new URL(C.auth.loginUrl,window.location.origin).pathname;if(n.search){const i=`${n.origin}${n.pathname}${n.hash||""}`;window.history.replaceState(null,"",i);return}n.searchParams.has("redirect")&&(n.searchParams.delete("redirect"),window.history.replaceState(null,"",n.toString()))}catch(n){console.error("Failed to sanitize URL:",n)}},[]),a.useEffect(()=>{const n=new URL(C.auth.loginUrl,window.location.origin).pathname;if(l&&window.location.pathname===n)try{const r=new URL(t,window.location.href);r.hash="",window.location.replace(r.toString())}catch(r){console.error("Failed to redirect to admin home:",r),window.location.replace(t)}},[l,t]);const s=(n,r)=>{try{const i=new URL(t,window.location.href);window.location.replace(i.href)}catch(i){console.error("Failed to redirect after login:",i),window.location.replace(t)}};return e.jsxs(e.Fragment,{children:[e.jsx(W,{onSuccess:s}),e.jsx(V,{})]})}export{Z as default};
