import{j as e,u as C,c as T,b as P,g as M,f as z}from"./index-CcImYpjw.js";import{r}from"./vendor-CTHwbxv5.js";import{T as j,c as F,U as N,d as S,V as b,C as A,B as U,e as _,f as E}from"./three.module-BbrlGYsb.js";import{L}from"./Lights-CKTtZWt_.js";import{a as R,C as $}from"./Controls-Dud2Nu6e.js";import{a as y,u as k,O}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var B=`varying vec3 vPosition;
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
  
  
}`,H=`precision mediump float;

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
  
}`,I=`varying vec3 vPosition;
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
}`,V=`precision mediump float;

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
  
}`;const w="/dashboard/";function G(){const i=y(j,`${w}textures/earth/day.jpg`),l=y(j,`${w}textures/earth/night.jpg`),t=y(j,`${w}textures/earth/specularClouds.jpg`);i.anisotropy=8,l.anisotropy=8,t.anisotropy=8;const o=Math.PI*.4,a=-1.5,s="#00aaff",c="#ff6600",h=r.useRef(null),m=r.useRef(null),p=r.useRef(null),x=[0,0,0],f=r.useMemo(()=>new F(1,64,64),[]),u=r.useRef({resolution:{value:new b(window.innerWidth,window.innerHeight)},delta:{value:0},elapsedTime:{value:0},uSunDirection:{value:new S(0,0,1)},uAtmosphereDayColor:new N(new A(s)),uAtmosphereTwilightColor:new N(new A(c)),toneMappingExposure:{value:1},uDayTexture:{value:i},uNightTexture:{value:l},uSpecularCloudsTexture:{value:t}}).current,g=()=>{const d=new _(1,o,a),n=new S().setFromSpherical(d);p.current&&p.current.position.copy(n).multiplyScalar(1.8),u.uSunDirection.value.copy(n)};return r.useEffect(()=>{g()},[o,a,i,l,t]),k((d,n)=>{u.delta.value=n,u.elapsedTime.value=d.clock.getElapsedTime(),u.uAtmosphereDayColor.value.set(s),u.uAtmosphereTwilightColor.value.set(c),m.current&&(m.current.rotation.y+=n*.12)}),e.jsxs(e.Fragment,{children:[e.jsx("mesh",{geometry:f,ref:m,position:x,children:e.jsx("shaderMaterial",{vertexShader:B,fragmentShader:H,uniforms:u,ref:h})}),e.jsxs("mesh",{position:x,scale:1.04,children:[e.jsx("primitive",{object:f}),e.jsx("shaderMaterial",{vertexShader:I,fragmentShader:V,side:U,transparent:!0,uniforms:u})]})]})}function K(){const l=r.useMemo(()=>{const t=[];for(let o=0;o<5e3;o++){const a=80+Math.random()*20,s=Math.random()*Math.PI*2,c=Math.acos(2*Math.random()-1);t.push(a*Math.sin(c)*Math.cos(s),a*Math.sin(c)*Math.sin(s),a*Math.cos(c))}return new Float32Array(t)},[]);return e.jsx(e.Fragment,{children:e.jsxs("points",{children:[e.jsx("bufferGeometry",{children:e.jsx("bufferAttribute",{attach:"attributes-position",args:[l,3]})}),e.jsx("pointsMaterial",{color:"white",size:.3,sizeAttenuation:!0})]})})}function W(){return e.jsxs(e.Fragment,{children:[e.jsx(L,{}),e.jsx(G,{}),e.jsx(K,{}),e.jsx($,{})]})}function q(){return e.jsx(e.Fragment,{children:e.jsx("div",{style:{width:"100vw",height:"100vh"},children:e.jsxs(R,{gl:{alpha:!0,toneMapping:E},shadows:!0,orthographic:!1,camera:{fov:75,near:.1,far:200,position:[0,0,2]},clear:{color:"#000000",alpha:0},children:[e.jsx(O,{makeDefault:!0,minDistance:1.4,maxDistance:4,target:[0,0,0],enablePan:!1}),e.jsx(W,{})]})})})}function J(){return e.jsx(e.Fragment,{children:e.jsx("div",{className:"spotlight",children:e.jsx("div",{className:"box",children:e.jsx("div",{className:"login",children:e.jsx("div",{className:"loginBx",children:"ADAF维仪利诚"})})})})})}function Q({onSuccess:i}){const l=T.app.name,[t,o]=r.useState(""),[a,s]=r.useState(""),[c,h]=r.useState(""),[m,p]=r.useState(!1),x=C(n=>n.login);function f(n){o(n.target.value)}function u(n){s(n.target.value)}function g(){if(!t)return h("请输入用户名"),!1;if(!a)return h("请输入密码"),!1;p(!0),h(""),P({username:t,password:a}).then(n=>{const v=n==null?void 0:n.access_token,D=n==null?void 0:n.user;v&&x(D,v),i==null||i(D,v)}).catch(n=>{const v=(n==null?void 0:n.message)||"登录失败，请稍后重试";h(v)}).finally(()=>p(!1))}function d(n){n.key==="Enter"&&!m&&g()}return e.jsx(e.Fragment,{children:e.jsxs("div",{className:"login_ui",children:[e.jsx("div",{className:"title",children:l}),e.jsx(J,{}),e.jsx("div",{className:"login_page",children:e.jsx("div",{className:"box",children:e.jsx("div",{className:"login",children:e.jsx("div",{className:"loginBox",children:e.jsxs("div",{className:"loginContent",children:[e.jsxs("h2",{children:[e.jsx("i",{className:"fa-solid fa-microchip"}),e.jsx("span",{children:"LOGIN"}),e.jsx("i",{className:"fa-solid fa-right-to-bracket"})]}),e.jsxs("div",{className:"form",children:[e.jsxs("div",{className:"loginForm",children:[e.jsx("input",{type:"text",placeholder:" ",value:t,onChange:f,onKeyDown:d}),e.jsx("div",{className:"underline"}),e.jsx("label",{children:"账号"})]}),e.jsxs("div",{className:"loginForm",children:[e.jsx("input",{type:"password",placeholder:" ",value:a,onChange:u,onKeyDown:d}),e.jsx("div",{className:"underline"}),e.jsx("label",{children:"密码"})]})]}),e.jsx("div",{className:"warning",children:c?e.jsxs("div",{className:"warningContent",children:[e.jsx("svg",{viewBox:"0 0 1024 1024",version:"1.1",xmlns:"http://www.w3.org/2000/svg",width:"200",height:"200",children:e.jsx("path",{d:"M931.616 576.992h-111.328v-19.072c0-10.848-0.608-21.44-1.696-31.904h113.12a25.6 25.6 0 0 1 25.664 25.536 25.6 25.6 0 0 1-25.76 25.44z m-183.776-214.656a304.224 304.224 0 0 0-36.704-36.224l82.304-81.728c10.112-10.08 26.528-10.08 36.64 0s10.08 26.4 0 36.352l-82.24 81.6z m21.024 503.68h59.968a25.6 25.6 0 1 1 0 51.104H195.04a25.568 25.568 0 1 1 0-51.104h59.968V560c0-140.864 115.072-255.072 256.992-255.072s256.992 114.208 256.992 255.072l-0.128 306.016z m-51.296-289.024c0-112.64-92.064-204.064-205.568-204.064-113.472 0-205.536 91.328-205.536 204.064v288.992h411.104v-288.992z m-201.056-108.608a25.856 25.856 0 0 1 36.384 0 25.376 25.376 0 0 1 0 36.128L497.056 560h92.32a25.536 25.536 0 0 1 23.584 35.52 26.24 26.24 0 0 1-6.304 26.624l-100.704 100a27.008 27.008 0 0 1-37.824 0 26.304 26.304 0 0 1 0-37.472l74.176-73.6h-90.016a24.736 24.736 0 0 1-11.936-3.296 25.408 25.408 0 0 1-20.672-6.944 25.536 25.536 0 0 1 0-36.128l96.832-96.32z m-29.92-213.216V134.752c0-14.112 11.552-25.536 25.664-25.536a25.6 25.6 0 0 1 25.664 25.536v120.416a318.016 318.016 0 0 0-25.92-1.312c-8.64 0.128-17.024 0.736-25.408 1.312z m-206.176 102.56L197.088 275.008a25.376 25.376 0 0 1 0-36 25.856 25.856 0 0 1 36.384 0l83.936 83.328a295.328 295.328 0 0 0-36.992 35.392z m-76.736 200.224v19.072H92.256c-14.208 0-25.664-11.424-25.664-25.536s11.552-25.536 25.664-25.536h113.12c-1.088 10.56-1.696 21.152-1.696 32z"})}),e.jsx("p",{children:c})]}):null}),e.jsx("button",{onClick:g,disabled:m,children:m?"登录中...":"登陆"})]})})})})}),e.jsx("div",{className:"icp",children:"辽ICP备2024020452号-8"}),e.jsx("div",{className:"copyright",children:"Earth maps materials from: Solar System Scope"})]})})}function re(){const i=C(o=>!!o.user),l=C(o=>o.initialized);r.useEffect(()=>{try{const o=new URL(window.location.href);if(o.search){const a=`${o.origin}${o.pathname}${o.hash||""}`;window.history.replaceState(null,"",a)}}catch(o){console.error("Failed to sanitize URL:",o)}},[]),r.useEffect(()=>{if(l&&i){const o=M();window.location.replace(o)}},[l,i]);const t=async(o,a)=>{try{await z();const s=M();window.location.replace(s)}catch(s){console.error("❌ 用户信息验证失败:",s),alert("登录成功但验证失败，请重新登录"),window.location.reload()}};return e.jsxs(e.Fragment,{children:[e.jsx(Q,{onSuccess:t}),e.jsx(q,{})]})}export{re as default};
