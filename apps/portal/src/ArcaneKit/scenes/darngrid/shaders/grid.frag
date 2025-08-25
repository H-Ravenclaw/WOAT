precision mediump float;

uniform float uTime;
uniform vec3 uColor;
uniform float uFreq;
uniform float uAmp;
uniform float uSpeed;
varying vec2 vUv;
varying vec3 vColors;

void main() {
  vec3 color = vec3(0.0);

  /* grid */
  vec2 cells = fract(vUv * 10.0);
  vec2 result = abs(cells - 0.5);
  float sx = 1.0 - smoothstep(0.0, 0.014, result.x);
  float sy = 1.0 - smoothstep(0.0, 0.014, result.y);
  // color = vec3(sx + sy);

  /* middle line */
  vec3 white = vec3(1.0);
  float line = smoothstep(0.0, 0.003, abs(vUv.y - 0.5));
  vec3 lineColor = mix(white, color, line);

  /* middle line use step */
  // float vUvC = abs(vUv.y - 0.5);
  // color = vec3(vUvC);
  // line = step(0.002, vUvC);
  // color = vec3(line);

  /* test step */
  // float x = step(0.4, result.x);
  // color = vec3(x);

  /* mix interpolation & smoothstep interpolation */
  vec3 red = vec3(1.0, 0.0, 0.0);
  vec3 blue = vec3(0.0, 0.0, 1.0);
  vec3 mixColor = mix(red, blue, vUv.x);
  float factor = smoothstep(0.0, 1.0, vUv.x); 
  if (vUv.y > 0.5) color = mixColor;
  else color = mix(red, blue, factor);
  color *= 1.0 - lineColor;

  float smoothstepGradient = vUv.y * 2.0 - factor;
  float smoothstepCurve = smoothstep(0.0, 0.003, abs(smoothstepGradient));
  color = vec3(smoothstepCurve * color);


  float remap = vUv.x * 0.5 + 0.5;
  float mixV = mix(0.0, 1.0, remap);
  float mixLine = smoothstep(0.0, 0.003, abs(vUv.y - mixV));
  color = vec3(mixLine) * color;



  gl_FragColor = vec4(color, 1.0);
}
