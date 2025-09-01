// uniform vec3 cameraPosition;
#define PI 3.14159265358979323846

uniform float delta;
uniform float elapsed;

float screenWidth = 1000.0;

varying vec3 vPosition;
varying vec3 vNormal;

#define NUM_OCTAVES 5

vec4 mod289(vec4 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 perm(vec4 x){return mod289(((x * 34.0) + 1.0) * x);}

float noise(vec3 p){
    vec3 a = floor(p);
    vec3 d = p - a;
    d = d * d * (3.0 - 2.0 * d);

    vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
    vec4 k1 = perm(b.xyxy);
    vec4 k2 = perm(k1.xyxy + b.zzww);

    vec4 c = k2 + a.zzzz;
    vec4 k3 = perm(c);
    vec4 k4 = perm(c + 1.0);

    vec4 o1 = fract(k3 * (1.0 / 41.0));
    vec4 o2 = fract(k4 * (1.0 / 41.0));

    vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);

    return o4.y * d.y + o4.x * (1.0 - d.y);
}

float fbm(vec3 x) {
	float v = 0.0;
	float a = 0.5;
	vec3 shift = vec3(100);
	for (int i = 0; i < NUM_OCTAVES; ++i) {
		v += a * noise(x);
		x = x * 2.0 + shift;
		a *= 0.5;
	}
	return v;
}

void main ()
{
  /* normal */
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = - 1.0 *  normal;

  /* stripes */
  // float repeatedY = vPosition.y + elapsed;
  float stripes = mod((vPosition.y - elapsed * 0.2) * 10.0, 1.0);
  stripes = pow(stripes, 3.0);

  vec3 viewDirection = normalize(vPosition - cameraPosition);
  float fresnelNoise = fbm(vPosition * 0.5 + elapsed * 0.5);
  // float fresnel = dot(viewDirection, normal) + 1.0;
  float fresnel = dot(viewDirection, normal) + 1.0 + fresnelNoise * 1.4;
  // float fresnel = dot(viewDirection, normal) + 1.0 + sin(elapsed + vPosition.y * 3.0) * 0.2;
  // fresnel += sin(elapsed + vPosition.y * 2.0) * 0.2;
  fresnel = pow(fresnel, 3.0);

  float falloff = smoothstep(3.0, 0.0, fresnel);

  float fresnelGraphic = fresnel * stripes;
  fresnelGraphic += fresnel * 6.0;
  fresnelGraphic *= falloff;

  vec3 color = vec3(0.0, 0.4, 1.0);
  // color *= noise(vPosition.y * elapsed);
  color *= fbm(vPosition);

  // color = vec3(falloff) * color;
  gl_FragColor = vec4(color, 1.0 - fresnelGraphic);
}