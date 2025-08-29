precision mediump float;

// uniform vec3 cameraPosition;
varying vec3 vPosition;
varying vec3 vNormal;

void main ()
{

  /* Final Color */
  vec3 color = vec3(0.1, 0.5, 1.0);
  gl_FragColor = vec4(color, 1.0);

  #include <tonemapping_fragment>
  // #include <colorspace_fragment>
}