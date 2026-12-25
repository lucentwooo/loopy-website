/* Draws part of a line picture, so the line can grow, or be pulled out, along its own path.
   Each picture comes with three helpers:
   - map: how far along the line each pixel sits
   - under: the bits of line that other bits cover up in the finished picture
   - shade: the line's shadow on its own, and when the line passes each part of it */

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x, -p.y) * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uPicture, uUnder, uShade;
uniform highp sampler2D uMap;
uniform vec2 uCrop;
uniform float uHead, uTail, uLead, uLength, uRadius, uUnderRows;
in vec2 uv; out vec4 color;
const vec2 MAP = vec2(1440., 380.);

vec3 readMap(vec2 at, float row) {
  vec3 c = floor(texelFetch(uMap, ivec2(min(at * MAP, MAP - 1.)) + ivec2(0, int(row * MAP.y)), 0).rgb * 255. + .5);
  return vec3((c.r * 16. + floor(c.g / 16.)) / 4095. * uLength, mod(c.g, 16.) / 15. * uRadius, c.b);
}
float shown(vec3 m) {
  if (m.z > 0.) return 0.;
  return smoothstep(0., 3., uHead * (uLength + uRadius) - m.x + m.y) * smoothstep(-3., 0., m.x + m.y - uTail * uLength);
}
// The shadow comes and goes far more softly than the line.
vec4 shadow(vec2 at) {
  vec2 s = texture(uShade, at).rg;
  float a = s.g / 4. * smoothstep(0., .25, uHead - s.r * .75) * smoothstep(-.3, 0., s.r - uTail);
  return vec4(vec3(.04, .12, .47) * a, a);
}
vec4 under(vec2 at, float row) { return texture(uUnder, vec2(at.x, (at.y + row) / uUnderRows)); }

void main() {
  vec2 at = vec2(uCrop.x + uv.x * uCrop.y, uv.y);
  vec4 top = texture(uPicture, at) * shown(readMap(at, 0.));
  // Two strands deep: what shows before the top one arrives, or after it has gone.
  float first = uTail > 0. ? 2. : 0.;
  vec4 below = vec4(0.);
  for (float row = first; row < first + 2.; row++) {
    below += (1. - below.a) * under(at, row) * shown(readMap(at, row + 1.));
  }
  if (uLead > 0.) {
    float off = abs(at.y - .771) * 760.;
    float cap = sqrt(max(0., uRadius * uRadius - off * off));
    float lead = smoothstep(0., 4. + max(0., off - uRadius) * 1.5, uLead * 2880. - at.x * 2880. + cap);
    below += (1. - below.a) * under(at, 4.) * lead;
  }
  color = top + (1. - top.a) * (below + (1. - below.a) * shadow(at));
}`;

export interface LineState {
  /** How much of the line is out, from its left end. */
  head: number;
  /** How much has been pulled away, from its left end. */
  tail?: number;
  /** How far across the picture the straight line has come in, behind the one being pulled. */
  lead?: number;
}

export interface LineSource {
  picture: HTMLImageElement;
  map: HTMLImageElement;
  under: HTMLImageElement;
  shade: HTMLImageElement;
  underRows: number;
  length: number;
  radius: number;
  /** The left edge and width of the part to show, as fractions of the picture. */
  crop: [number, number];
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

/** Returns null when the browser can't draw it. The still picture then stays up. */
export function createLine(canvas: HTMLCanvasElement, source: LineSource): ((state: LineState) => void) | null {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'p'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  [source.picture, source.under, source.shade, source.map].forEach((image, unit) => {
    const isMap = image === source.map;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, image === source.picture || image === source.under);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, isMap ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, isMap ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(at(['uPicture', 'uUnder', 'uShade', 'uMap'][unit]), unit);
  });
  gl.uniform2f(at('uCrop'), ...source.crop);
  gl.uniform1f(at('uLength'), source.length);
  gl.uniform1f(at('uRadius'), source.radius);
  gl.uniform1f(at('uUnderRows'), source.underRows);
  const [uHead, uTail, uLead] = ['uHead', 'uTail', 'uLead'].map(at);

  return ({ head, tail = 0, lead = 0 }) => {
    const scale = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform1f(uHead, head);
    gl.uniform1f(uTail, tail);
    gl.uniform1f(uLead, lead);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
