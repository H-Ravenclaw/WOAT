precision mediump float;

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
  /*
  view direction in world space
  从一个点出发，到 Camera 所在的位置的 Vector，means it contains length and direction
  Calculate: world position of camera - world position of point （向量 = 终点坐标 - 起点坐标）
  */
  vec3 viewDirection = normalize(cameraPosition - vPosition);

  // Ambient Lighting 没有方向的环境光
  vec3 ambient = vec3(0.5);

  // Hemisphere Lighting 来自上下两个方向的半球光
  vec3 skyColor = vec3(0.0, 0.3, 0.6);
  vec3 groundColor = vec3(0.6, 0.3, 0.1);
  float hemiMix = remap(normal.y, -1.0, 1.0, 0.0, 1.0);
  vec3 hemi = mix(groundColor, skyColor, hemiMix);

  // Diffuse lighting 来自光源方向的漫反射光 Lambertian 朗伯反射
  vec3 lightColor = vec3(1.0, 1.0, 1.0);
  float dotproduct = max(0.0, dot(lightDirection, normal));
  vec3 diffuse = dotproduct * lightColor * 2.0;

  // Phong Specular 高光反射 冯氏光照模型
  vec3 r = normalize(reflect(-lightDirection, normal));
  float phongValue = max(0.0, dot(viewDirection, r));
  phongValue = pow(phongValue, 32.0);

  // Specular IBL | Image Based Lighting | Environment mapping | Reflection mapping 基于图像的光照
  vec3 iblCoord = normalize(reflect(-viewDirection, normal));
  vec3 iblSample = textureCube(uSpecularMap, iblCoord).xyz;
  vec3 specular = vec3(phongValue);
  specular += iblSample * 2.0;

  // Fresnel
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
  // color = pow(color, vec3(1.0 / 2.2));

  // color = normal;
  // color = viewDirection;
  // color = vec3(fresnel);
  // color = vT;

  gl_FragColor = vec4(color, 1.0);
}
