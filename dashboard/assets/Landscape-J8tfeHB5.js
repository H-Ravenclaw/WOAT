import{j as e}from"./index-CcImYpjw.js";import{C as d,a as v}from"./Controls-Dud2Nu6e.js";import{r as o}from"./vendor-CTHwbxv5.js";import{b as r,N as i,V as s,T as p}from"./three.module-BbrlGYsb.js";import{L as m}from"./Lights-CKTtZWt_.js";import{a as h,u as x}from"./OrbitControls-CrUVgwaa.js";import"./router-CTRlYPIN.js";var l=`precision mediump float;

attribute vec3 colors;

varying vec2 vUv;
varying vec3 vColors;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vUv = uv;
  vColors = colors;
}`,c=`uniform vec2 uResolution;
uniform int uFunction;
uniform float uTime;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform int uSmapleNoise;
uniform int uWarpingNoise;
uniform int uOutputNoise;

vec3 color = vec3(0.0);
vec3 white = vec3(1.0, 1.0, 1.0);
vec3 blue = vec3(0.082, 0.482, 0.784);
vec3 lightBlue = vec3(0.4, 0.6, 0.9);
vec3 darkBlue = vec3(0.1, 0.15, 0.4);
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

/* ---------- ~~~~ || _ || ~~~~ ---------- */

vec4 filteredSample (sampler2D target, vec2 coords)
{
  vec2 textureSize = vec2(4096.0, 2048.0);
  
  
  vec2 pc = coords * textureSize - 0.5;
  vec2 base = floor(pc) + 0.5;

  vec4 s1 = texture2D(target, (base + vec2(0.0, 0.0)) / textureSize);
  vec4 s2 = texture2D(target, (base + vec2(1.0, 0.0)) / textureSize);
  vec4 s3 = texture2D(target, (base + vec2(0.0, 1.0)) / textureSize);
  vec4 s4 = texture2D(target, (base + vec2(1.0, 1.0)) / textureSize);

  vec2 f = smoothstep(0.0, 1.0, fract(pc));

  vec4 px1 = mix(s1, s2, f.x);
  vec4 px2 = mix(s3, s4, f.x);
  vec4 result = mix(px1, px2, f.y);

  return result;
}

/* ---------- ~~~~ || _ || ~~~~ ---------- */

/*
The MIT License
Copyright ©️ 2013 Inigo Quilez
Permission is hereby granted, free of charge, to any person obtaining
https:
https:
https:
SimonDev: Renamed function to "Math_Random" from "hash"
*/
float Math_Random (vec2 p)
{
  float n = 50.0;
  p = n * fract( p*0.3183099 + vec2(0.71, 0.113) );
  return -1.0 + 2.0 * fract( p.x*p.y*(p.x+p.y) );
}
vec4 valueNoise (vec2 coords)
{
  vec2 textureSize = vec2(1.0);
  
  
  
  vec2 pc = coords * textureSize;
  vec2 base = floor(pc);

  float s1 = Math_Random((base + vec2(0.0, 0.0)) / textureSize);
  float s2 = Math_Random((base + vec2(1.0, 0.0)) / textureSize);
  float s3 = Math_Random((base + vec2(0.0, 1.0)) / textureSize);
  float s4 = Math_Random((base + vec2(1.0, 1.0)) / textureSize);

  vec2 f = smoothstep(0.0, 1.0, fract(pc));

  float px1 = mix(s1, s2, f.x);
  float px2 = mix(s3, s4, f.x);
  float result = mix(px1, px2, f.y);

  return vec4(result);
}

/* ---------- ~~~~ || _ || ~~~~ ---------- */

/* The MIT License
Copyright © 2013 Inigo Quilez
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
https:
https:
https:
*/
vec3 hash( vec3 p ) 
{
	p = vec3( dot(p,vec3(127.1,311.7, 74.7)),
            dot(p,vec3(269.5,183.3,246.1)),
            dot(p,vec3(113.5,271.9,124.6)));

	return -1.0 + 2.0*fract(sin(p)*43758.5453123);
}

float gradientNoise( in vec3 p )
{
  vec3 i = floor( p );
  vec3 f = fract( p );
	
	vec3 u = f*f*(3.0-2.0*f);

  float s1 = dot( hash( i + vec3(0.0,0.0,0.0) ), f - vec3(0.0,0.0,0.0) );
  float s2 = dot( hash( i + vec3(1.0,0.0,0.0) ), f - vec3(1.0,0.0,0.0) );
  float s3 = dot( hash( i + vec3(0.0,1.0,0.0) ), f - vec3(0.0,1.0,0.0) );
  float s4 = dot( hash( i + vec3(1.0,1.0,0.0) ), f - vec3(1.0,1.0,0.0) );
  float s5 = dot( hash( i + vec3(0.0,0.0,1.0) ), f - vec3(0.0,0.0,1.0) );
  float s6 = dot( hash( i + vec3(1.0,0.0,1.0) ), f - vec3(1.0,0.0,1.0) );
  float s7 = dot( hash( i + vec3(0.0,1.0,1.0) ), f - vec3(0.0,1.0,1.0) );
  float s8 = dot( hash( i + vec3(1.0,1.0,1.0) ), f - vec3(1.0,1.0,1.0) );

  return mix(
    mix(
      mix( s1, s2, u.x ),
      mix( s3, s4, u.x ),
      u.y
    ),
    mix(
      mix( s5, s6, u.x ),
      mix( s7, s8, u.x ),
      u.y
    ),
    u.z
  );
}

float fbm(vec3 p, int octaves, float persistence, float lacunarity) {
  float amplitude = 1.0;
  float frequency = 1.0;
  float total = 0.0;
  float normalization = 0.0;

  for (int i = 0; i < octaves; ++i) {
    float noiseValue = gradientNoise(p * frequency);
    total += noiseValue * amplitude;
    normalization += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  total /= normalization;
  total = smoothstep(-1.0, 1.0, total);

  return total;
}

float ridgedFBM(vec3 p, int octaves, float persistence, float lacunarity) {
  float amplitude = 0.5;
  float frequency = 1.0;
  float total = 0.0;
  float normalization = 0.0;

  for (int i = 0; i < octaves; ++i) {
    float noiseValue = gradientNoise(p * frequency);
    noiseValue = abs(noiseValue);
    noiseValue = 1.0 - noiseValue;

    total += noiseValue * amplitude;
    normalization += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  total /= normalization;
  total *= total;

  return total;
}

float turbulenceFBM(vec3 p, int octaves, float persistence, float lacunarity) {
  float amplitude = 0.5;
  float frequency = 1.0;
  float total = 0.0;
  float normalization = 0.0;

  for (int i = 0; i < octaves; ++i) {
    float noiseValue = gradientNoise(p * frequency);
    noiseValue = abs(noiseValue);

    total += noiseValue * amplitude;
    normalization += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  total /= normalization;

  return total;
}

float cellular(vec3 coords) {
  vec2 gridBasePosition = floor(coords.xy);
  vec2 gridCoordOffset = fract(coords.xy);

  float closest = 1.0;
  for (float y = -2.0; y <= 2.0; y += 1.0) {
    for (float x = -2.0; x <= 2.0; x += 1.0) {
      vec2 neighbourCellPosition = vec2(x, y);
      vec2 cellWorldPosition = gridBasePosition + neighbourCellPosition;
      vec2 cellOffset = vec2(
        gradientNoise(vec3(cellWorldPosition, coords.z) + vec3(243.432, 324.235, 0.0)),
        gradientNoise(vec3(cellWorldPosition, coords.z))
      );

      float distToNeighbour = length(
          neighbourCellPosition + cellOffset - gridCoordOffset);
      closest = min(closest, distToNeighbour);
    }
  }

  return closest;
}

float stepped(float noiseSample) {
  float steppedSample = floor(noiseSample * 10.0) / 10.0;
  float remainder = fract(noiseSample * 10.0);
  steppedSample = (steppedSample - remainder) * 0.5 + 0.5;
  return steppedSample;
}

float domainWarpingFBM(vec3 coords) {
  vec3 offset = vec3(0.0);
  vec3 offset2 = vec3(0.0);
  float noiseSample = 0.0;

  switch (uWarpingNoise) {
    case 1:
      offset = vec3(fbm(coords, 4, 0.5, 2.0), fbm(coords + vec3(43.235, 23.112, 0.0), 4, 0.5, 2.0), 0.0);
      noiseSample = fbm(coords + offset, 1, 0.5, 2.0);

      offset2 = vec3( fbm(coords + 4.0 * offset + vec3(5.325, 1.421, 3.235), 4, 0.5, 2.0), fbm(coords + 4.0 * offset + vec3(4.32, 0.532, 6.324), 4, 0.5, 2.0), 0.0);
      noiseSample = fbm(coords + 4.0 * offset2, 1, 0.5, 2.0);

      break;
    case 2:
      offset = vec3(ridgedFBM(coords, 4, 0.5, 2.0), ridgedFBM(coords + vec3(43.235, 23.112, 0.0), 4, 0.5, 2.0), 0.0);
      noiseSample = ridgedFBM(coords + offset, 1, 0.5, 2.0);

      offset2 = vec3( ridgedFBM(coords + 4.0 * offset + vec3(5.325, 1.421, 3.235), 4, 0.5, 2.0), ridgedFBM(coords + 4.0 * offset + vec3(4.32, 0.532, 6.324), 4, 0.5, 2.0), 0.0);
      noiseSample = ridgedFBM(coords + 4.0 * offset2, 1, 0.5, 2.0);

      break;
    case 3:
      offset = vec3(turbulenceFBM(coords, 4, 0.5, 2.0), turbulenceFBM(coords + vec3(43.235, 23.112, 0.0), 4, 0.5, 2.0), 0.0);
      noiseSample = turbulenceFBM(coords + offset, 1, 0.5, 2.0);

      offset2 = vec3( turbulenceFBM(coords + 4.0 * offset + vec3(5.325, 1.421, 3.235), 4, 0.5, 2.0), turbulenceFBM(coords + 4.0 * offset + vec3(4.32, 0.532, 6.324), 4, 0.5, 2.0), 0.0);
      noiseSample = turbulenceFBM(coords + 4.0 * offset2, 1, 0.5, 2.0);

      break;
    case 4:
      offset = vec3(cellular(coords), cellular(coords + vec3(43.235, 23.112, 0.0)), 0.0);
      noiseSample = cellular(coords + offset);

      offset2 = vec3( cellular(coords + 4.0 * offset + vec3(5.325, 1.421, 3.235)), cellular(coords + 4.0 * offset + vec3(4.32, 0.532, 6.324)), 0.0);
      noiseSample = cellular(coords + 4.0 * offset2);

      break;
  }

  return noiseSample;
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

mat2 rotate2D (float radian)
{
  float s = sin(radian);
  float c = cos(radian);
  return mat2(vec2(c, s), vec2(-s, c));
}

/* ---------- ~~~~ || _ || ~~~~ ---------- */

vec3 GenerateSkey ()
{
  float skyGradient = smoothstep(0.875, 1.0, vUv.y);
  vec3 sky = mix(lightBlue, darkBlue, skyGradient);
  if (vUv.y > 0.0) return vec3(sky);
  else return vec3(vUv, 0.0);
}

vec3 DrawMountains (vec3 background, vec3 mountainColor, vec2 pixelCoords, float depth)
{
  float y = fbm(vec3(depth + pixelCoords.x / 256.0, 1.432, 3.643), 6, 0.5, 2.0) * 256.0;

  vec3 fogColor = lightBlue;
  float fogFactor = smoothstep(0.0, 8000.0, depth) * 0.5;
  
  float heightFactor  = smoothstep(256.0, -512.0, pixelCoords.y);
  heightFactor = pow(heightFactor, 4.0);
  fogFactor = mix(heightFactor, fogFactor, fogFactor);

  mountainColor = mix(mountainColor, fogColor, fogFactor);

  float sdfMountain = pixelCoords.y - y;

  float blur = 1.0 + smoothstep(200.0, 6000.0, depth) * 128.0 + smoothstep(200.0, -1400.0, depth) * 128.0;
  vec3 color = mix(mountainColor, background, smoothstep(0.0, blur, sdfMountain));
  return color;
}

/* ---------- ~~~~ || _ || ~~~~ ---------- */

void main () {
  float zoom = 0.2;
  vec2 uv = vUv;
  vec3 coords = vec3(vUv, 0.0);
  vec2 pixelCoords = (vUv - 0.5) * uResolution; 
  float noiseSample = 0.0;

  vec3 color = vec3(0.0);
  color = GenerateSkey();

  vec2 timeOffset = vec2(uTime * 50.0, 0.0);
  vec2 mountainCoords = (pixelCoords - vec2(0.0, 400.0)) * 8.0 + timeOffset;
  color = DrawMountains(color, vec3(0.5), mountainCoords, 6000.0);
  mountainCoords = (pixelCoords - vec2(0.0, 360.0)) * 4.0 + timeOffset;
  color = DrawMountains(color, vec3(0.45), mountainCoords, 3200.0);
  mountainCoords = (pixelCoords - vec2(0.0, 280.0)) * 2.0 + timeOffset;
  color = DrawMountains(color, vec3(0.4), mountainCoords, 1600.0);
  mountainCoords = (pixelCoords - vec2(0.0, 150.0)) * 1.0 + timeOffset;
  color = DrawMountains(color, vec3(0.35), mountainCoords, 800.0);
  mountainCoords = (pixelCoords - vec2(0.0, -100.0)) * 0.5 + timeOffset;
  color = DrawMountains(color, vec3(0.3), mountainCoords, 400.0);
  mountainCoords = (pixelCoords - vec2(0.0, -500.0)) * 0.25 + timeOffset;
  color = DrawMountains(color, vec3(0.25), mountainCoords, 200.0);
  mountainCoords = (pixelCoords - vec2(0.0, -1400.0)) * 0.125 + timeOffset;
  color = DrawMountains(color, vec3(0.2), mountainCoords, 0.0);

  gl_FragColor = vec4(color, 1.0);
}`;function g(){const n=h(p,"/dashboard/textures/day.jpg");n.wrapS=r,n.wrapT=r,n.minFilter=i,n.magFilter=i;const t=o.useRef(null),f=o.useRef(null),a=o.useMemo(()=>({uTime:{value:0},uResolution:{value:new s(window.innerWidth,window.innerHeight)},uTexture:{value:n},uSmapleNoise:{value:2},uWarpingNoise:{value:3},uOutputNoise:{value:7}}),[]);return x(u=>{t.current&&(t.current.uniforms.uTime.value=u.clock.getElapsedTime())}),o.useEffect(()=>{window.addEventListener("resize",()=>{a.uResolution.value=new s(window.innerWidth,window.innerHeight)})},[]),e.jsxs(e.Fragment,{children:[e.jsx(m,{}),e.jsxs("mesh",{rotation:[0,0,0],position:[.5,.5,0],ref:f,children:[e.jsx("planeGeometry",{args:[1,1]}),e.jsx("shaderMaterial",{ref:t,vertexShader:l,fragmentShader:c,uniforms:a,transparent:!0,depthWrite:!1},`${l}-${c}`)]}),e.jsx(d,{})]})}function O(){return e.jsx("div",{style:{width:"100vw",height:"100vh"},children:e.jsx(v,{containerStyle:{background:"#f5f7fa"},clear:{color:"#000000",alpha:0},orthographic:!0,camera:{left:0,right:1,top:1,bottom:0,near:.1,far:2,position:[0,0,1]},children:e.jsx(g,{})})})}export{O as default};
