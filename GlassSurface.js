const mounted = new WeakMap();
let stylesInstalled = false;
let filterCounter = 0;

const lengthValue = value => typeof value === "number" ? value + "px" : String(value);

function installStyles() {
  if (stylesInstalled || !document.head) return;
  stylesInstalled = true;
  const style = document.createElement("style");
  style.id = "glassSurfaceStyles";
  style.textContent = [
    ".glass-surface{--glass-frost:.1;--glass-fill:.08;--glass-saturation:1;--glass-saturation-boost:1.4;--glass-radius:20px;position:relative;isolation:isolate;border-radius:var(--glass-radius);transition:opacity .26s ease-out;}",
    ".glass-surface--svg{background:rgba(255,255,255,var(--glass-frost));backdrop-filter:var(--glass-filter) saturate(var(--glass-saturation));-webkit-backdrop-filter:var(--glass-filter) saturate(var(--glass-saturation));box-shadow:inset 0 0 2px 1px rgba(255,255,255,.24),inset 0 0 11px 3px rgba(255,255,255,.08),0 8px 24px rgba(0,0,0,.06),inset 0 8px 24px rgba(0,0,0,.035)}",
    ".glass-surface--fallback{background:rgba(255,255,255,var(--glass-fill,.08));backdrop-filter:blur(12px) saturate(var(--glass-saturation-boost,1.4)) brightness(1.04);-webkit-backdrop-filter:blur(12px) saturate(var(--glass-saturation-boost,1.4)) brightness(1.04);box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset 0 -1px 0 rgba(255,255,255,.09),inset 0 0 2px 1px rgba(255,255,255,.19),inset 0 0 12px 3px rgba(255,255,255,.055),0 4px 16px rgba(0,0,0,.07),0 12px 34px rgba(0,0,0,.045)}",
    ".glass-surface__canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;display:block!important;border-radius:inherit!important;pointer-events:none!important;z-index:0!important;}",
    ".glass-surface__sheen,.glass-surface__rim{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3}",
    ".glass-surface__sheen{background:linear-gradient(135deg,rgba(255,255,255,.23),transparent 40%,transparent 66%,rgba(255,255,255,.095));}",
    ".glass-surface__rim{padding:1px;background:linear-gradient(145deg,rgba(255,255,255,.58),rgba(255,255,255,.13) 43%,rgba(255,255,255,.045) 64%,rgba(255,255,255,.32));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;}",
    ".glass-surface>:not(.glass-surface__canvas):not(.glass-surface__sheen):not(.glass-surface__rim){position:relative;z-index:2;}",
    ".glass-surface--sidebar{box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 0 28px rgba(255,255,255,.035),0 22px 70px rgba(0,0,0,.2)}",
    ".glass-surface--quiet{box-shadow:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -1px 0 rgba(255,255,255,.07),0 5px 18px rgba(0,0,0,.075)}",
    ".glass-surface--tab{box-shadow:inset 0 1px 0 rgba(255,255,255,.26),inset 0 0 24px rgba(255,255,255,.035),0 9px 26px rgba(0,0,0,.13)}",
    ".glass-surface:focus-visible{outline:2px solid rgba(255,255,255,.92);outline-offset:3px}",
    "@media(prefers-reduced-motion:reduce){.glass-surface{transition:none!important}.glass-surface__canvas{display:none!important}}"
  ].join("\n");
  document.head.appendChild(style);
}

function getBackdrop(value) {
  const node = value && typeof value === "object" && "current" in value ? value.current : value;
  if (!node) return null;
  if (node instanceof HTMLImageElement || node instanceof HTMLVideoElement || node instanceof HTMLCanvasElement) return node;
  return null;
}

function smoothstep(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / Math.max(.0001, b - a)));
  return t * t * (3 - 2 * t);
}

function roundedRectDistance(x, y, width, height, radius) {
  const qx = Math.abs(x - width * .5) - (width * .5 - radius);
  const qy = Math.abs(y - height * .5) - (height * .5 - radius);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

function createDisplacementMap(width, height, radius, soften) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return canvas;
  const image = context.createImageData(width, height);
  const data = image.data;
  const band = Math.max(7, Math.min(24, 10 + soften * 3));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const d = roundedRectDistance(x + .5, y + .5, width, height, Math.min(radius, width * .5, height * .5));
      const dx = roundedRectDistance(Math.min(width - .5, x + 1.5), y + .5, width, height, radius) -
                 roundedRectDistance(Math.max(.5, x - .5), y + .5, width, height, radius);
      const dy = roundedRectDistance(x + .5, Math.min(height - .5, y + 1.5), width, height, radius) -
                 roundedRectDistance(x + .5, Math.max(.5, y - .5), width, height, radius);
      const magnitude = Math.hypot(dx, dy) || 1;
      const edge = 1 - smoothstep(0, band, Math.abs(d));
      const strength = edge * .32;
      data[i] = Math.max(0, Math.min(255, 128 + dx / magnitude * strength * 127));
      data[i + 1] = Math.max(0, Math.min(255, 128 + dy / magnitude * strength * 127));
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

function imageContentBox(node) {
  const rect = node.getBoundingClientRect();
  const nw = node instanceof HTMLImageElement ? node.naturalWidth : node instanceof HTMLVideoElement ? node.videoWidth : node.width;
  const nh = node instanceof HTMLImageElement ? node.naturalHeight : node instanceof HTMLVideoElement ? node.videoHeight : node.height;
  if (!nw || !nh) return null;
  const fit = node instanceof HTMLImageElement ? getComputedStyle(node).objectFit : "fill";
  if (fit === "fill") return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
  const contain = Math.min(rect.width / nw, rect.height / nh);
  const cover = Math.max(rect.width / nw, rect.height / nh);
  const scale = fit === "cover" ? cover : fit === "contain" ? contain : fit === "none" ? 1 : Math.min(1, contain);
  const width = nw * scale;
  const height = nh * scale;
  return { x: rect.left + (rect.width - width) * .5, y: rect.top + (rect.height - height) * .5, width, height };
}

function supportsSvgBackdropFilter() {
  const isWebKit = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg/.test(navigator.userAgent);
  const isFirefox = /Firefox/.test(navigator.userAgent);
  if (isWebKit || isFirefox) return false;
  const probe = document.createElement("div");
  probe.style.backdropFilter = "url(#glass-filter-probe)";
  return probe.style.backdropFilter !== "";
}

function createSvgFilter(element, props) {
  const id = "glass-filter-" + (++filterCounter);
  const width = Math.max(1, Math.round(element.getBoundingClientRect().width));
  const height = Math.max(1, Math.round(element.getBoundingClientRect().height));
  const radius = Number(props.borderRadius) || 20;
  const soften = Math.max(0, Number(props.displace) || 0);
  const scale = Number(props.distortionScale);
  const mapSvg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + " " + height + '">',
    '<defs><linearGradient id="r" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#f00"/></linearGradient>',
    '<linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#0f0"/></linearGradient></defs>',
    '<rect width="100%" height="100%" fill="#808080"/>',
    '<rect width="100%" height="100%" rx="' + radius + '" fill="url(#r)"/>',
    '<rect width="100%" height="100%" rx="' + radius + '" fill="url(#g)" opacity=".8"/>',
    '</svg>'
  ].join("");
  const mapUrl = "data:image/svg+xml," + encodeURIComponent(mapSvg);
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  const defs = document.createElementNS(ns, "defs");
  const filter = document.createElementNS(ns, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("x", "-10%");
  filter.setAttribute("y", "-10%");
  filter.setAttribute("width", "120%");
  filter.setAttribute("height", "120%");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  const image = document.createElementNS(ns, "feImage");
  image.setAttribute("href", mapUrl);
  image.setAttribute("x", "0");
  image.setAttribute("y", "0");
  image.setAttribute("width", String(width));
  image.setAttribute("height", String(height));
  image.setAttribute("preserveAspectRatio", "none");
  image.setAttribute("result", "displacement");
  const bend = document.createElementNS(ns, "feDisplacementMap");
  bend.setAttribute("in", "SourceGraphic");
  bend.setAttribute("in2", "displacement");
  bend.setAttribute("scale", String(Number.isFinite(scale) ? scale : -180));
  bend.setAttribute("xChannelSelector", "R");
  bend.setAttribute("yChannelSelector", "G");
  bend.setAttribute("result", "bent");
  const blur = document.createElementNS(ns, "feGaussianBlur");
  blur.setAttribute("in", "bent");
  blur.setAttribute("stdDeviation", String(Math.max(.2, soften * .7)));
  filter.append(image, bend, blur);
  defs.appendChild(filter);
  svg.appendChild(defs);
  document.body.appendChild(svg);
  element.style.setProperty("--glass-filter", "url(#" + id + ")");
  element.style.backdropFilter = "url(#" + id + ") saturate(" + (props.saturation || 1) + ")";
  element.style.webkitBackdropFilter = "url(#" + id + ") saturate(" + (props.saturation || 1) + ")";
  return svg;
}

function compile(gl, type, source) {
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

function makeWebGLRenderer(canvas, element, backdrop, props) {
  if (!backdrop || !(backdrop instanceof HTMLImageElement) || !backdrop.complete || !backdrop.naturalWidth) return null;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
  if (!gl) return null;
  const vertexSource = "#version 300 es\nin vec2 aPosition;out vec2 vUv;void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}";
  const fragmentSource = [
    "#version 300 es",
    "precision highp float;",
    "in vec2 vUv;",
    "uniform sampler2D uBackdrop;",
    "uniform sampler2D uMap;",
    "uniform vec2 uOrigin;",
    "uniform vec2 uStep;",
    "uniform vec2 uImageSize;",
    "uniform float uScale;",
    "out vec4 outColor;",
    "void main(){",
    "vec2 mapValue=texture(uMap,vUv).rg-vec2(.5);",
    "vec2 base=uOrigin+vUv*uStep;",
    "vec2 shift=mapValue*uScale/max(uImageSize,vec2(1.));",
    "vec3 baseColor=texture(uBackdrop,clamp(base,vec2(0.),vec2(1.))).rgb;",
    "float red=texture(uBackdrop,clamp(base+shift,vec2(0.),vec2(1.))).r;",
    "float green=texture(uBackdrop,clamp(base+shift+vec2(10./uImageSize.x,0.),vec2(0.),vec2(1.))).g;",
    "float blue=texture(uBackdrop,clamp(base+shift+vec2(20./uImageSize.x,0.),vec2(0.),vec2(1.))).b;",
    "vec3 refracted=vec3(red,green,blue);",
    "outColor=vec4(mix(baseColor,refracted,.96),.96);",
    "}"
  ].join("\n");
  const vs = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  const vertices = new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.useProgram(program);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const backdropTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, backdropTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backdrop); }
  catch (error) { return null; }
  const mapTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, mapTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const size = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(1, Math.round(element.clientWidth * size));
  const height = Math.max(1, Math.round(element.clientHeight * size));
  const map = createDisplacementMap(width, height, Number(props.borderRadius) || 20, Number(props.displace) || 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  const uniforms = {
    backdrop: gl.getUniformLocation(program, "uBackdrop"),
    map: gl.getUniformLocation(program, "uMap"),
    origin: gl.getUniformLocation(program, "uOrigin"),
    step: gl.getUniformLocation(program, "uStep"),
    imageSize: gl.getUniformLocation(program, "uImageSize"),
    scale: gl.getUniformLocation(program, "uScale")
  };
  const draw = () => {
    const rect = element.getBoundingClientRect();
    const box = imageContentBox(backdrop);
    if (!box || !rect.width || !rect.height) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width * pixelRatio));
    const height = Math.max(1, Math.round(rect.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const originX = (rect.left - box.x) / box.width;
    const originY = 1 - (rect.bottom - box.y) / box.height;
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, backdropTexture);
    gl.uniform1i(uniforms.backdrop, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mapTexture);
    gl.uniform1i(uniforms.map, 1);
    gl.uniform2f(uniforms.origin, originX, originY);
    gl.uniform2f(uniforms.step, rect.width / box.width, rect.height / box.height);
    gl.uniform2f(uniforms.imageSize, backdrop.naturalWidth, backdrop.naturalHeight);
    gl.uniform1f(uniforms.scale, Number(props.distortionScale) || -180);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  draw();
  return { gl, program, buffer, draw, destroy() { gl.deleteTexture(backdropTexture); gl.deleteTexture(mapTexture); gl.deleteBuffer(buffer); gl.deleteProgram(program); } };
}

export default class GlassSurface {
  static mount(element, props = {}) {
    if (!element || !(element instanceof Element)) return null;
    installStyles();
    const previous = mounted.get(element);
    if (previous) previous.destroy();

    const borderRadius = props.borderRadius == null ? 20 : props.borderRadius;
    const backgroundOpacity = props.backgroundOpacity == null ? 0 : props.backgroundOpacity;
    const distortionScale = props.distortionScale == null ? -180 : props.distortionScale;
    const displace = props.displace == null ? 0 : props.displace;
    element.classList.add("glass-surface");
    if (props.variant) element.classList.add("glass-surface--" + props.variant);
    element.style.setProperty("--glass-radius", lengthValue(borderRadius));
    const frost = Math.max(0, Math.min(.45, Number(backgroundOpacity) || 0));
    const saturation = props.saturation == null ? 1 : Number(props.saturation);
    element.style.setProperty("--glass-frost", String(frost));
    element.style.setProperty("--glass-fill", String(.04 + frost * .36));
    element.style.setProperty("--glass-saturation", String(saturation));
    element.style.setProperty("--glass-saturation-boost", String(saturation * 1.4));
    element.style.borderRadius = lengthValue(borderRadius);
    if (props.width != null) element.style.width = lengthValue(props.width);
    if (props.height != null) element.style.height = lengthValue(props.height);
    if (props.variant === "sidebar") {
      element.style.setProperty("background", "rgba(255,255,255,var(--glass-fill,.08))", "important");
      element.style.setProperty("border-right-color", "rgba(255,255,255,.2)", "important");
    }
    if (props.variant === "tab") {
      element.style.setProperty("background", "rgba(255,255,255,.035)", "important");
      element.style.setProperty("border-color", "rgba(255,255,255,.16)", "important");
    }

    const originalMask = {
      mask: element.style.mask,
      webkitMask: element.style.webkitMask,
      maskImage: element.style.maskImage,
      webkitMaskImage: element.style.webkitMaskImage,
      maskSize: element.style.maskSize,
      webkitMaskSize: element.style.webkitMaskSize,
      maskRepeat: element.style.maskRepeat,
      webkitMaskRepeat: element.style.webkitMaskRepeat
    };
    if (props.shape) {
      const shapeUrl = 'url("' + String(props.shape).replace(/["\\\n\r]/g, "") + '")';
      element.style.maskImage = shapeUrl;
      element.style.webkitMaskImage = shapeUrl;
      element.style.maskSize = "contain";
      element.style.webkitMaskSize = "contain";
      element.style.maskRepeat = "no-repeat";
      element.style.webkitMaskRepeat = "no-repeat";
      element.style.maskPosition = "center";
      element.style.webkitMaskPosition = "center";
    }

    const canvas = document.createElement("canvas");
    canvas.className = "glass-surface__canvas";
    canvas.setAttribute("aria-hidden", "true");
    const sheen = document.createElement("span");
    sheen.className = "glass-surface__sheen";
    sheen.setAttribute("aria-hidden", "true");
    const rim = document.createElement("span");
    rim.className = "glass-surface__rim";
    rim.setAttribute("aria-hidden", "true");
    element.append(canvas, sheen, rim);

    const backdrop = getBackdrop(props.backdrop);
    let svgFilter = null;
    let renderer = null;
    let resizeObserver = null;
    let resizeFrame = 0;
    let destroyed = false;
    const useWebGL = !!backdrop && props.refraction !== false && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (useWebGL) {
      element.classList.add("glass-surface--fallback");
      const begin = () => {
        if (destroyed || renderer || !backdrop.complete) return;
        renderer = makeWebGLRenderer(canvas, element, backdrop, props);
        if (!renderer) return;
        element.classList.add("glass-surface--webgl");
        element.classList.remove("glass-surface--fallback", "glass-surface--svg");
      };
      if (backdrop.complete) begin();
      else backdrop.addEventListener("load", begin, { once: true });
    } else if (props.refraction !== false && supportsSvgBackdropFilter()) {
      svgFilter = createSvgFilter(element, { ...props, distortionScale, displace });
      element.classList.add("glass-surface--svg");
    } else {
      element.classList.add("glass-surface--fallback");
    }

    const refresh = () => {
      if (destroyed) return;
      if (renderer) renderer.draw();
      else if (svgFilter) {
        const next = createSvgFilter(element, { ...props, distortionScale, displace });
        svgFilter.remove();
        svgFilter = next;
      }
    };
    const scheduleRefresh = () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; refresh(); });
    };
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(element);
    }
    window.addEventListener("resize", scheduleRefresh, { passive: true });
    window.addEventListener("scroll", scheduleRefresh, { passive: true, capture: true });
    if (backdrop && !backdrop.complete) backdrop.addEventListener("load", scheduleRefresh);

    const instance = {
      element,
      canvas,
      mode: renderer ? "webgl" : svgFilter ? "svg" : "frosted-fallback",
      refresh,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (resizeFrame) cancelAnimationFrame(resizeFrame);
        if (resizeObserver) resizeObserver.disconnect();
        window.removeEventListener("resize", scheduleRefresh);
        window.removeEventListener("scroll", scheduleRefresh, true);
        if (renderer) renderer.destroy();
        if (svgFilter) svgFilter.remove();
        canvas.remove();
        sheen.remove();
        rim.remove();
        element.classList.remove("glass-surface", "glass-surface--svg", "glass-surface--fallback", "glass-surface--webgl");
        if (props.variant) element.classList.remove("glass-surface--" + props.variant);
        element.style.removeProperty("--glass-radius");
        element.style.removeProperty("--glass-frost");
        element.style.removeProperty("--glass-fill");
        element.style.removeProperty("--glass-saturation");
        element.style.removeProperty("--glass-saturation-boost");
        element.style.removeProperty("--glass-filter");
        if (props.shape) {
          element.style.mask = originalMask.mask;
          element.style.webkitMask = originalMask.webkitMask;
          element.style.maskImage = originalMask.maskImage;
          element.style.webkitMaskImage = originalMask.webkitMaskImage;
          element.style.maskSize = originalMask.maskSize;
          element.style.webkitMaskSize = originalMask.webkitMaskSize;
          element.style.maskRepeat = originalMask.maskRepeat;
          element.style.webkitMaskRepeat = originalMask.webkitMaskRepeat;
        }
        mounted.delete(element);
      }
    };
    mounted.set(element, instance);
    return instance;
  }
}
