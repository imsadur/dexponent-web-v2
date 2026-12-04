// Minimal raw-WebGL helpers for the hero orb and the glass loop.
//
// Why not three.js: current three.js (r163+) only runs on WebGL 2. Some Android phones (several
// Samsung Galaxy models among them) only expose WebGL 1 in Chrome, so three.js threw and those two
// graphics never appeared. Both scenes are a single custom shader each, so they now draw with
// plain WebGL, which works on WebGL 2 and WebGL 1 alike, and three.js is no longer downloaded for
// them. Shaders are written in GLSL ES 1.00, which both context types accept.

export type GL = WebGLRenderingContext | WebGL2RenderingContext;

export function getGL(canvas: HTMLCanvasElement, opts: WebGLContextAttributes = {}): GL | null {
  const attrs: WebGLContextAttributes = { alpha: true, antialias: true, premultipliedAlpha: true, ...opts };
  try {
    return (
      (canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl", attrs) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl", attrs) as WebGLRenderingContext | null)
    );
  } catch {
    return null;
  }
}

// highp where the GPU supports it in fragment shaders, mediump otherwise.
export const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

export function createProgram(gl: GL, vert: string, frag: string): WebGLProgram | null {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.warn("[gl] shader compile failed:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, "precision highp float;\n" + vert);
  const fs = compile(gl.FRAGMENT_SHADER, PRECISION + frag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) {
    console.warn("[gl] program link failed:", gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export function uniforms(gl: GL, prog: WebGLProgram, names: string[]) {
  const out: Record<string, WebGLUniformLocation | null> = {};
  for (const n of names) out[n] = gl.getUniformLocation(prog, n);
  return out;
}

export function buffer(gl: GL, data: Float32Array | Uint16Array, target: number = gl.ARRAY_BUFFER) {
  const b = gl.createBuffer();
  gl.bindBuffer(target, b);
  gl.bufferData(target, data, gl.STATIC_DRAW);
  return b;
}

export function attrib(gl: GL, prog: WebGLProgram, name: string, buf: WebGLBuffer | null, size: number) {
  const loc = gl.getAttribLocation(prog, name);
  if (loc < 0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
}

/* ---------------- column-major 4x4 matrices (same layout as WebGL / three.js) --------------- */

export type Mat4 = Float32Array;

export function perspective(fovDeg: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  // prettier-ignore
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

// Rotation for Euler angles in three.js's default "XYZ" order (R = Rx · Ry · Rz), with uniform
// scale and a translation.
export function compose(rx: number, ry: number, rz: number, s = 1, tx = 0, ty = 0, tz = 0): Mat4 {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  const ae = a * e, af = a * f, be = b * e, bf = b * f;
  // prettier-ignore
  return new Float32Array([
    c * e * s, (af + be * d) * s, (bf - ae * d) * s, 0,
    -c * f * s, (ae - bf * d) * s, (be + af * d) * s, 0,
    d * s, -b * c * s, a * c * s, 0,
    tx, ty, tz, 1,
  ]);
}

export function translation(x: number, y: number, z: number): Mat4 {
  // prettier-ignore
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

// Upper-left 3x3 (the shaders normalise the result, so uniform scale doesn't matter).
export function mat3Of(m: Mat4): Float32Array {
  return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
}

/* ---------------------------------- geometry ---------------------------------- */

// Same vertices, subdivision and winding as three.js IcosahedronGeometry(1, detail), non-indexed:
// returns positions (unit sphere); the normal of each vertex is its position.
export function icosphere(detail: number): Float32Array {
  const t = (1 + Math.sqrt(5)) / 2;
  // prettier-ignore
  const V = [-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1];
  // prettier-ignore
  const I = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  const out: number[] = [];
  const v = (i: number) => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]];
  const lerp = (p: number[], q: number[], k: number) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  const push = (p: number[]) => {
    const l = Math.hypot(p[0], p[1], p[2]);
    out.push(p[0] / l, p[1] / l, p[2] / l);
  };
  const cols = detail + 1;
  for (let f = 0; f < I.length; f += 3) {
    const a = v(I[f]), b = v(I[f + 1]), c = v(I[f + 2]);
    const grid: number[][][] = [];
    for (let i = 0; i <= cols; i++) {
      grid[i] = [];
      const aj = lerp(a, c, i / cols), bj = lerp(b, c, i / cols);
      const rows = cols - i;
      for (let j = 0; j <= rows; j++) grid[i][j] = j === 0 && i === cols ? aj : lerp(aj, bj, j / rows);
    }
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < 2 * (cols - i) - 1; j++) {
        const k = Math.floor(j / 2);
        if (j % 2 === 0) {
          push(grid[i][k + 1]);
          push(grid[i + 1][k]);
          push(grid[i][k]);
        } else {
          push(grid[i][k + 1]);
          push(grid[i + 1][k + 1]);
          push(grid[i + 1][k]);
        }
      }
  }
  return new Float32Array(out);
}

// A (segX × segY) grid of uv coordinates in [0,1]², as triangles (indexed). Same as the uv of
// three.js PlaneGeometry; the glass loop builds its surface from uv alone.
export function uvGrid(segX: number, segY: number) {
  const uv = new Float32Array((segX + 1) * (segY + 1) * 2);
  let n = 0;
  for (let iy = 0; iy <= segY; iy++)
    for (let ix = 0; ix <= segX; ix++) {
      uv[n++] = ix / segX;
      uv[n++] = 1 - iy / segY;
    }
  const idx = new Uint16Array(segX * segY * 6);
  n = 0;
  for (let iy = 0; iy < segY; iy++)
    for (let ix = 0; ix < segX; ix++) {
      const a = ix + (segX + 1) * iy, b = ix + (segX + 1) * (iy + 1), c = ix + 1 + (segX + 1) * (iy + 1), d = ix + 1 + (segX + 1) * iy;
      idx[n++] = a; idx[n++] = b; idx[n++] = d;
      idx[n++] = b; idx[n++] = c; idx[n++] = d;
    }
  return { uv, idx };
}

// Frees the context's GPU slot right away (instead of at garbage collection).
export function loseContext(gl: GL | null) {
  try {
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* already gone */
  }
}
