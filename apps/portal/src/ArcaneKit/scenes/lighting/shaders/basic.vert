precision mediump float;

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
  // localSpacePosition.x += sin(uTime * 2.0) * 2.0;
  // localSpacePosition.z += cos(uTime);
  // localSpacePosition.y *= remap(-cos(uTime), -1.0, 1.0, 0.5, 1.5);

  /*
  一个纯旋转矩阵必须满足：
    列向量两两正交 —— 用 dot product = 0 验证
    每个列向量长度 = 1 
  */
  // mat3 m = mat3(
  //   cos(uTime), 0.0, -sin(uTime),
  //   0.0, 1.0, 0.0,
  //   sin(uTime), 0.0, cos(uTime)
  // );
  mat3 m = mat3(
    vec3(cos(uTime), 0.0, sin(uTime)),
    vec3(0.0, 1.0, 0.0),
    vec3(-sin(uTime), 0.0, cos(uTime))
  );

  float animation = easeOutQuint(clamp(uTime - 1.0, 0.0, 1.0));
  localSpacePosition = animation * m * localSpacePosition;
  // localSpacePosition.z *= cos(uTime);

  float t = sin(localSpacePosition.y * 8.0 * sin(uTime * 1.2));
  // float t = sin(localSpacePosition.y * 8.0 + uTime * 12.0);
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
}

// mat3 m = mat3(
//   a1, a2, a3,
//   b1, b2, b3,
//   c1, c2, c3
// )
// mat3 m = mat3(
//   vec3(a1, b1, c1),
//   vec3(a2, b2, c2),
//   vec3(a3, b3, c3),
// )