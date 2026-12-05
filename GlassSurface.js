const mounted = new WeakMap();
let sharedStylesReady = false;
let filterSequence = 0;

function asLength(value) {
  return typeof value === "number" ? value + "px" : String(value);
}

function imageSource(value) {
  const source = value && typeof value === "object" && "current" in value ? value.current : value;
  if (!source) return "";
  if (typeof source === "string") return source;
  if (source.currentSrc || source.src) return source.currentSrc || source.src;
  return "";
}

function installStyles() {
  if (sharedStylesReady || !document.head) return;
  sharedStylesReady = true;
  const style = document.createElement("style");
  style.id = "glassSurfaceRuntimeStyles";
  style.textContent = [
    ".glass-surface{position:relative;isolation:isolate;backdrop-filter:blur(24px) saturate(1.45);--glass-bg-opacity:.1;--glass-radius:18px;--glass-rim-opacity:.52;border-radius:var(--glass-radius)}",
    ".glass-surface:before{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;border-radius:inherit;background:linear-gradient(145deg,rgba(255,255,255,var(--glass-bg-opacity)),rgba(255,255,255,.025) 46%,rgba(255,255,255,.055)),var(--glass-backdrop-image,none);background-size:cover;background-position:center;box-shadow:inset 0 1px rgba(255,255,255,.24),inset 0 -1px rgba(255,255,255,.04)}",
    ".glass-surface:after{content:'';position:absolute;inset:0;z-index:3;pointer-events:none;border:1px solid rgba(255,255,255,var(--glass-rim-opacity));border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.025),0 8px 28px rgba(0,0,0,.12)}",
    ".glass-surface__canvas{position:absolute!important;inset:0!important;z-index:1!important;width:100%!important;height:100%!important;display:block!important;pointer-events:none!important;border-radius:inherit!important;opacity:var(--glass-canvas-opacity,.9)!important}",
    ".glass-surface>:not(.glass-surface__canvas){position:relative;z-index:2}",
    ".glass-surface--quiet:before{background:linear-gradient(145deg,rgba(255,255,255,var(--glass-bg-opacity)),rgba(255,255,255,.018) 54%,rgba(255,255,255,.045)),var(--glass-backdrop-image,none)}",
    ".glass-surface--tab{overflow:hidden;box-shadow:inset 0 1px rgba(255,255,255,.14),0 8px 24px rgba(0,0,0,.18)}",
    ".glass-surface--sidebar{box-shadow:inset 0 1px rgba(255,255,255,.15),12px 0 50px rgba(0,0,0,.18)}",
    "@media(prefers-reduced-motion:reduce){.glass-surface__canvas{display:none!important}.glass-surface{scroll-behavior:auto!important}}"
  ].join("\n");
  document.head.appendChild(style);
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createRenderer(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: "low-power"
  });
  if (!gl) return null;

  const vertexSource =
    "#version 300 es\n" +
    "in vec2 a_position;\n" +
    "out vec2 v_uv;\n" +
    "void main(){v_uv=a_position*0.5+0.5;gl_Position=vec4(a_position,0.0,1.0);}\n";
  const fragmentSource =
    "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec2 v_uv;\n" +
    "uniform vec2 u_resolution;\n" +
    "uniform vec2 u_pointer;\n" +
    "uniform float u_time;\n" +
    "uniform float u_displace;\n" +
    "uniform float u_distortion;\n" +
    "uniform float u_opacity;\n" +
    "out vec4 outColor;\n" +
    "float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}\n" +
    "void main(){\n" +
    "vec2 uv=v_uv;float aspect=u_resolution.x/max(1.0,u_resolution.y);\n" +
    "vec2 point=uv-u_pointer;point.x*=aspect;float radius=length(point);\n" +
    "float pointerGlow=exp(-radius*(7.0+abs(u_distortion)*0.012));\n" +
    "float ripple=sin((uv.x*8.0+sin(uv.y*7.0+u_time*0.55)*u_displace*0.16+u_time*0.12)*6.28318);\n" +
    "float ripple2=sin((uv.y*6.0-uv.x*3.8+u_time*0.09)*6.28318);\n" +
    "float caustic=pow(max(0.0,ripple*ripple2*0.5+0.5),5.0);\n" +
    "float grain=hash(floor(uv*u_resolution*0.32+u_time*0.04));\n" +
    "float edgeDistance=min(min(uv.x,1.0-uv.x),min(uv.y,1.0-uv.y));\n" +
    "float rim=1.0-smoothstep(0.0,0.075,edgeDistance);\n" +
    "float highlight=caustic*0.16+pointerGlow*0.18+rim*0.13+grain*0.012;\n" +
    "float alpha=clamp(highlight*u_opacity,0.0,0.24);\n" +
    "outColor=vec4(vec3(1.0),alpha);}\n";

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1, 1, -1, -1, 1,
    -1, 1, 1, -1, 1, 1
  ]), gl.STATIC_DRAW);

  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  return {
    gl,
    program,
    buffer,
    uniforms: {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      time: gl.getUniformLocation(program, "u_time"),
      displace: gl.getUniformLocation(program, "u_displace"),
      distortion: gl.getUniformLocation(program, "u_distortion"),
      opacity: gl.getUniformLocation(program, "u_opacity")
    }
  };
}

export default class GlassSurface {
  static mount(element, props = {}) {
    if (!element || !(element instanceof Element)) return null;
    installStyles();

    const existing = mounted.get(element);
    if (existing) existing.destroy();

    const borderRadius = props.borderRadius == null ? 18 : props.borderRadius;
    const backgroundOpacity = props.backgroundOpacity == null ? 0.1 : props.backgroundOpacity;
    const distortionScale = props.distortionScale == null ? -120 : props.distortionScale;
    const displace = props.displace == null ? 0.45 : props.displace;

    element.classList.add("glass-surface");
    if (props.variant) element.classList.add("glass-surface--" + props.variant);
    element.style.setProperty("--glass-radius", asLength(borderRadius));
    element.style.setProperty("--glass-bg-opacity", String(Math.max(0, Math.min(0.32, backgroundOpacity))));
    element.style.setProperty("--glass-rim-opacity", String(props.rimOpacity == null ? 0.52 : props.rimOpacity));

    if (props.width != null) element.style.width = asLength(props.width);
    if (props.height != null) element.style.height = asLength(props.height);

    const backdrop = imageSource(props.backdrop);
    if (backdrop) {
      element.style.setProperty("--glass-backdrop-image", 'url("' + backdrop.replace(/["\\\n\r]/g, "") + '")');
      element.dataset.glassBackdrop = "true";
    } else {
      element.style.removeProperty("--glass-backdrop-image");
      delete element.dataset.glassBackdrop;
    }

    if (props.shape) {
      const mask = 'url("' + String(props.shape).replace(/["\\\n\r]/g, "") + '") center / contain no-repeat';
      element.style.mask = mask;
      element.style.webkitMask = mask;
    }

    const refractionEnabled = props.refraction !== false;
    const filterId = "glass-surface-filter-" + (++filterSequence);
    let filterSvg = null;
    let usesSvgRefraction = false;
    if (refractionEnabled && document.body) {
      const svgNS = "http://www.w3.org/2000/svg";
      filterSvg = document.createElementNS(svgNS, "svg");
      filterSvg.setAttribute("aria-hidden", "true");
      filterSvg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
      const defs = document.createElementNS(svgNS, "defs");
      const filter = document.createElementNS(svgNS, "filter");
      filter.setAttribute("id", filterId);
      filter.setAttribute("x", "-12%");
      filter.setAttribute("y", "-12%");
      filter.setAttribute("width", "124%");
      filter.setAttribute("height", "124%");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      const turbulence = document.createElementNS(svgNS, "feTurbulence");
      turbulence.setAttribute("type", "fractalNoise");
      turbulence.setAttribute("baseFrequency", "0.018 0.026");
      turbulence.setAttribute("numOctaves", "2");
      turbulence.setAttribute("seed", String((filterSequence % 17) + 3));
      turbulence.setAttribute("result", "glassNoise");
      const softenMap = document.createElementNS(svgNS, "feGaussianBlur");
      softenMap.setAttribute("in", "glassNoise");
      softenMap.setAttribute("stdDeviation", String(Math.max(0, Number(displace) || 0)));
      softenMap.setAttribute("result", "glassMap");
      const bend = document.createElementNS(svgNS, "feDisplacementMap");
      bend.setAttribute("in", "SourceGraphic");
      bend.setAttribute("in2", "glassMap");
      bend.setAttribute("scale", String(Number(distortionScale) || 0));
      bend.setAttribute("xChannelSelector", "R");
      bend.setAttribute("yChannelSelector", "G");
      bend.setAttribute("result", "glassBend");
      const soften = document.createElementNS(svgNS, "feGaussianBlur");
      soften.setAttribute("in", "glassBend");
      soften.setAttribute("stdDeviation", "0.25");
      filter.append(turbulence, softenMap, bend, soften);
      defs.appendChild(filter);
      filterSvg.appendChild(defs);
      document.body.appendChild(filterSvg);

      const isWebKit = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg/.test(navigator.userAgent);
      const isFirefox = /Firefox/.test(navigator.userAgent);
      const probe = document.createElement("div");
      probe.style.backdropFilter = "url(#" + filterId + ")";
      usesSvgRefraction = !isWebKit && !isFirefox && probe.style.backdropFilter !== "";
      if (usesSvgRefraction) {
        element.style.backdropFilter = "url(#" + filterId + ") blur(10px) saturate(1.3)";
        element.style.removeProperty("-webkit-backdrop-filter");
      } else {
        element.style.backdropFilter = "blur(24px) saturate(1.45)";
        element.style.webkitBackdropFilter = "blur(24px) saturate(1.45)";
      }
    }

    const canvas = document.createElement("canvas");
    canvas.className = "glass-surface__canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("role", "presentation");
    element.prepend(canvas);

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = props.webgl === false || reducedMotion ? null : createRenderer(canvas);
    let raf = 0;
    let visible = true;
    let destroyed = false;
    let pointerX = 0.5;
    let pointerY = 0.5;
    const startTime = performance.now();

    const draw = () => {
      if (!renderer || destroyed || !visible) return;
      const gl = renderer.gl;
      const u = renderer.uniforms;
      gl.useProgram(renderer.program);
      gl.uniform2f(u.resolution, canvas.width, canvas.height);
      gl.uniform2f(u.pointer, pointerX, 1 - pointerY);
      gl.uniform1f(u.time, (performance.now() - startTime) / 1000);
      gl.uniform1f(u.displace, Number(displace) || 0);
      gl.uniform1f(u.distortion, Number(distortionScale) || 0);
      gl.uniform1f(u.opacity, Math.min(1.8, 0.7 + backgroundOpacity * 5.5));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const resize = () => {
      const rect = element.getBoundingClientRect();
      const ratio = Math.min(1.6, Math.max(1, window.devicePixelRatio || 1));
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      if (renderer) {
        renderer.gl.viewport(0, 0, canvas.width, canvas.height);
        draw();
      }
    };

    const animate = () => {
      raf = 0;
      if (destroyed || !renderer || reducedMotion || !visible || document.hidden) return;
      draw();
      raf = window.requestAnimationFrame(animate);
    };

    const onPointerMove = (event) => {
      const rect = element.getBoundingClientRect();
      pointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
      pointerY = Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)));
      if (renderer && !raf && visible && !document.hidden && !reducedMotion) {
        raf = window.requestAnimationFrame(animate);
      }
    };
    const onPointerLeave = () => {
      pointerX = 0.5;
      pointerY = 0.5;
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
      } else if (renderer && !reducedMotion && !raf && visible) {
        raf = window.requestAnimationFrame(animate);
      }
    };

    element.addEventListener("pointermove", onPointerMove, { passive: true });
    element.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility, { passive: true });

    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (!visible && raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else if (visible && renderer && !reducedMotion && !raf && !document.hidden) {
        raf = window.requestAnimationFrame(animate);
      }
    }, { rootMargin: "80px" }) : null;
    if (observer) observer.observe(element);

    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(element);
    window.addEventListener("resize", resize, { passive: true });
    resize();

    if (renderer && !reducedMotion && !raf) raf = window.requestAnimationFrame(animate);

    const instance = {
      element,
      canvas,
      renderer: !!renderer,
      svgRefraction: usesSvgRefraction,
      refresh: resize,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (raf) window.cancelAnimationFrame(raf);
        if (observer) observer.disconnect();
        if (resizeObserver) resizeObserver.disconnect();
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", onVisibility);
        element.removeEventListener("pointermove", onPointerMove);
        element.removeEventListener("pointerleave", onPointerLeave);
        canvas.remove();
        if (filterSvg) filterSvg.remove();
        element.style.removeProperty("backdrop-filter");
        element.style.removeProperty("-webkit-backdrop-filter");
        element.classList.remove("glass-surface");
        if (props.variant) element.classList.remove("glass-surface--" + props.variant);
        element.style.removeProperty("--glass-radius");
        element.style.removeProperty("--glass-bg-opacity");
        element.style.removeProperty("--glass-rim-opacity");
        element.style.removeProperty("--glass-backdrop-image");
        if (props.shape) {
          element.style.removeProperty("mask");
          element.style.removeProperty("-webkit-mask");
        }
        delete element.dataset.glassBackdrop;
        mounted.delete(element);
      }
    };
    mounted.set(element, instance);
    return instance;
  }
}
