/**
 * WebGL Gargantua Black Hole Shader Engine
 * Drives the full-viewport background stage and renders offscreen thumbnails for project cards.
 */
window.BlackHoleShader = (() => {
  const VERTEX_SRC = `
    attribute vec2 a;
    void main() {
      gl_Position = vec4(a, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SRC = `
    precision mediump float;
    uniform vec2 u_res, u_m;
    uniform float u_t, u_seed, u_hue;
    uniform vec4 u_view;

    float h21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
        mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    vec3 hueShift(vec3 c, float a) {
      float s = sin(a), k = cos(a);
      vec3 ax = vec3(0.57735);
      return c * k + cross(ax, c) * s + ax * dot(ax, c) * (1.0 - k);
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
      vec2 p = uv * (1.25 * u_view.x) + u_view.yz - u_m * 0.08;

      // ~9-degree clockwise camera tilt
      float tilt = 0.155;
      float ct = cos(tilt), st = sin(tilt);
      vec2 q = vec2(p.x * ct - p.y * st, p.x * st + p.y * ct);
      q.y -= 0.03;

      float r = length(q);
      float rs = 0.275;

      // 1. Upper gravitational lensed arch
      float wingBlend = exp(-q.x * q.x * 5.2);
      float archCircleY = sqrt(max(rs * rs * 1.18 - q.x * q.x * 0.82, 0.0));
      float archTargetY = archCircleY * wingBlend - 0.028 * (1.0 - wingBlend);
      float dArch = abs(q.y - archTargetY);

      float archCore = exp(-dArch * 42.0) * smoothstep(0.85, 0.22, abs(q.x));
      float archGlow = exp(-dArch * 11.0) * 0.48 * smoothstep(1.05, 0.2, abs(q.x));
      float archSub = (0.75 + 0.25 * sin(dArch * 140.0 - u_t * 2.0)) * archCore;
      float upperArch = (archSub * 1.35 + archGlow) * smoothstep(-0.06, 0.04, q.y);

      // 2. Inner photon ring
      float dPhoton = abs(r - rs * 0.93);
      float photonRing = exp(-dPhoton * 95.0) * 0.95 * smoothstep(-0.12, 0.12, q.y + 0.06);

      // 3. Lower secondary lensed arc
      float dBottom = abs(r - rs * 1.13);
      float bottomMask = smoothstep(-0.16, -0.27, q.y) * smoothstep(0.26, 0.04, abs(q.x));
      float bottomArc = (exp(-dBottom * 55.0) * 1.15 + exp(-dBottom * 14.0) * 0.35) * bottomMask;

      // Tertiary outer Einstein wisps
      float wispTop = exp(-abs(r - rs * 1.27) * 85.0) * smoothstep(0.18, 0.28, q.y) * smoothstep(0.22, 0.05, abs(q.x + 0.12)) * 0.45;
      float wispBot = exp(-abs(r - rs * 1.31) * 90.0) * smoothstep(-0.22, -0.32, q.y) * smoothstep(0.22, 0.05, abs(q.x - 0.11)) * 0.35;

      // 4. Foreground accretion disk
      float dy = q.y + 0.022;
      float perspective = 6.8 + clamp(-dy * 14.0, -2.5, 6.0);
      vec2 diskPlane = vec2(q.x, dy * perspective);
      float diskR = length(diskPlane);
      float diskAngle = atan(diskPlane.y, diskPlane.x);

      float diskInner = smoothstep(rs * 0.82, rs * 1.18, diskR);
      float diskOuter = exp(-max(diskR - rs * 1.05, 0.0) * 1.55);
      float planeVert = exp(-abs(dy) * (13.0 - clamp(-dy * 22.0, 0.0, 8.5)));
      float frontBias = smoothstep(0.055, -0.025, dy);

      float flow = diskAngle * 1.5 - u_t * 1.35 + 6.5 / (diskR + 0.18);
      float n1 = vnoise(vec2(diskR * 26.0, flow));
      float n2 = vnoise(vec2(diskR * 58.0 + 13.7, flow * 1.8));
      float streaks = mix(0.38, 1.35, n1 * 0.65 + n2 * 0.35);
      streaks *= 0.82 + 0.18 * sin(diskR * 95.0 - u_t * 3.0 + n1 * 4.0);

      float horizonCrease = exp(-abs(dy) * 46.0) * smoothstep(rs * 0.7, rs * 1.25, abs(q.x) + 0.22) * exp(-abs(q.x) * 1.45);
      float wingHotspot = exp(-abs(dy) * 24.0) * exp(-pow(abs(q.x) - rs * 1.18, 2.0) * 18.0) * 1.25;

      float diskIntensity = diskInner * diskOuter * planeVert * frontBias * streaks * 1.55;
      diskIntensity += horizonCrease * 1.45 + wingHotspot;

      float doppler = clamp(1.0 - q.x * 0.22, 0.78, 1.28);
      diskIntensity *= doppler;

      // 5. Event horizon occlusion
      float inShadow = smoothstep(rs * 0.94, rs * 0.90, r);
      float frontCrossing = smoothstep(0.018, -0.035, dy) * smoothstep(rs * 0.75, rs * 1.15, diskR);
      float shadowMask = 1.0 - inShadow * (1.0 - frontCrossing);

      // 6. Color grading & tone mapping
      float totalLight = (upperArch + photonRing + diskIntensity) * shadowMask + bottomArc + wispTop + wispBot;
      float ambientGlow = (0.042 / (r * r + 0.065)) * (1.0 - inShadow * 0.92);
      totalLight += ambientGlow * 0.65;

      vec3 colDark  = vec3(0.14, 0.04, 0.01);
      vec3 colRust  = vec3(0.68, 0.22, 0.04);
      vec3 colAmber = vec3(1.0,  0.62, 0.16);
      vec3 colCream = vec3(1.0,  0.95, 0.82);

      vec3 col = mix(colDark, colRust, smoothstep(0.02, 0.28, totalLight));
      col = mix(col, colAmber, smoothstep(0.22, 0.72, totalLight));
      col = mix(col, colCream, smoothstep(0.65, 1.65, totalLight));
      col *= totalLight;

      col += vec3(0.85, 0.22, 0.05) * bottomArc * 0.6;

      if (abs(u_hue) > 0.1) {
        col = hueShift(col, u_hue * 0.006);
      }

      vec2 starUV = floor((q + u_seed * 0.17) * 42.0);
      float sh = h21(starUV);
      if (sh > 0.9945 && r > rs * 1.15) {
        vec2 sf = fract((q + u_seed * 0.17) * 42.0) - 0.5;
        float stPt = smoothstep(0.18, 0.0, length(sf)) * (sh - 0.9945) * 180.0;
        col += vec3(1.0, 0.92, 0.8) * stPt * exp(-totalLight * 2.0);
      }

      col += vec3(0.018, 0.010, 0.006) * (1.0 - inShadow);
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      col += (h21(gl_FragCoord.xy + u_seed) - 0.5) * 0.015;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn('WebGL shader compile error:', gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  }

  function createRenderer(canvas, preserveDrawingBuffer) {
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: Boolean(preserveDrawingBuffer),
      powerPreference: 'low-power'
    });
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posAttr = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {};
    ['u_res', 'u_t', 'u_m', 'u_seed', 'u_hue', 'u_view'].forEach((name) => {
      uniforms[name] = gl.getUniformLocation(program, name);
    });

    return {
      gl,
      draw(width, height, opts = {}) {
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        const m = opts.m || [0, 0];
        const view = opts.view || [1, 0, 0, 0];

        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.u_res, width, height);
        gl.uniform1f(uniforms.u_t, opts.t || 0);
        gl.uniform2f(uniforms.u_m, m[0], m[1]);
        gl.uniform1f(uniforms.u_seed, opts.seed || 0);
        gl.uniform1f(uniforms.u_hue, opts.hue || 0);
        gl.uniform4f(uniforms.u_view, view[0], view[1], view[2], view[3]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  function mountStage(canvas) {
    const renderer = createRenderer(canvas, false);
    if (!renderer) {
      canvas.hidden = true;
      return null;
    }

    const reduced = prefersReducedMotion();
    let rafId = 0;
    let lastFrame = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let destroyed = false;
    const startTime = performance.now();

    function getResolution() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.55;
      return [
        Math.max(2, Math.round(rect.width * scale)),
        Math.max(2, Math.round(rect.height * scale))
      ];
    }

    function renderLoop(now) {
      if (destroyed) return;
      rafId = 0;
      if (document.hidden) return;

      rafId = requestAnimationFrame(renderLoop);
      if (now - lastFrame < 33) return; // Cap at ~30fps for low GPU/battery draw
      lastFrame = now;

      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;

      const [w, h] = getResolution();
      renderer.draw(w, h, {
        t: (now - startTime) / 1000,
        m: [mx, my],
        seed: 0,
        hue: 0,
        view: [1, 0, 0, 0]
      });
    }

    function renderStatic() {
      if (!reduced) return;
      const [w, h] = getResolution();
      renderer.draw(w, h, { t: 4, m: [0, 0], seed: 0, hue: 0, view: [1, 0, 0, 0] });
    }

    function onVisibilityChange() {
      if (!destroyed && !reduced && !rafId && !document.hidden) {
        rafId = requestAnimationFrame(renderLoop);
      }
    }

    function onPointerMove(e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX / window.innerWidth - 0.5;
      ty = -(e.clientY / window.innerHeight - 0.5);
    }

    function onContextLost(e) {
      e.preventDefault();
    }

    if (reduced) {
      renderStatic();
    } else {
      onVisibilityChange();
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', renderStatic, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);

    return {
      destroy() {
        destroyed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', renderStatic);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        const ext = renderer.gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      }
    };
  }

  function renderProjectArt(artConfigs, width = 720, height = 540) {
    const offscreen = document.createElement('canvas');
    const renderer = createRenderer(offscreen, false);
    if (!renderer) return null;

    const urls = artConfigs.map((cfg) => {
      const seed = Array.isArray(cfg.seed) ? cfg.seed[0] : cfg.seed || 0;
      const center = cfg.center || [0, 0];
      renderer.draw(width, height, {
        t: (seed + 1) * 4.5,
        m: [0, 0],
        seed,
        hue: (cfg.hue || 0) * 12,
        view: [1.15, center[0] * 0.35, center[1] * 0.35, 0]
      });
      return offscreen.toDataURL('image/jpeg', 0.86);
    });

    const ext = renderer.gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();

    return urls;
  }

  return { mountStage, renderProjectArt };
})();
