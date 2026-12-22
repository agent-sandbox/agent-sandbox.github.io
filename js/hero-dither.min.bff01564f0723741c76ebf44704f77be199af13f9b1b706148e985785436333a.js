(function(){"use strict";const s="#00111d",o="#1bc697",i="#bdff00",a=.2,t=5,r=`
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPtr;          // pointer x (0..1), y (0..1 from the top), strength
uniform vec3 uBg, uA, uB;
uniform float uStrength;
uniform float uSteps;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; }
  return s;
}
// Ordered dithering: the threshold of a cell in an 8x8 Bayer matrix.
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 c = floor(gl_FragCoord.xy);
  // x from the left, y from the top, both 0..1; ar keeps the noise round
  vec2 uv = vec2(c.x / uRes.x, 1.0 - c.y / uRes.y);
  float ar = uRes.x / uRes.y;
  float t = floor(uTime * uSteps) / uSteps;

  // Four bands, each hanging from the top to a wavy lower edge. The
  // shorter ones are denser, so the top is densest. Inside a band the
  // light is strongest at its edge and thins out above it.
  float v = 0.0, mixAB = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float level = 0.5 - 0.1 * fi;
    float edge = 0.1 + 0.13 * fi
      + (0.26 + 0.06 * fi) * (fbm(vec2(uv.x * ar * (2.6 - 0.35 * fi) + fi * 7.3 + t * (0.012 + 0.018 * fi), fi * 3.1)) - 0.5)
      + uPtr.z * (0.04 + 0.015 * fi) * exp(-pow((uv.x - uPtr.x) * ar / 0.22, 2.0));
    if (uv.y < edge) {
      float d = level * mix(1.0, 0.3, smoothstep(0.0, 0.18 + 0.05 * fi, edge - uv.y));
      if (d > v) { v = d; mixAB = fi / 3.0; }
    }
  }

  float lit = step(bayer8(c) + 0.008, v) * (0.85 + 0.15 * hash(c));
  vec3 ink = mix(uA, uB, mixAB);
  // lower down, the ink sinks almost into the background
  float fade = mix(1.0, 0.15, smoothstep(0.05, 0.45, uv.y));
  vec3 col = mix(uBg, ink, lit * uStrength * fade);
  gl_FragColor = vec4(col, 1.0);
}`,e=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function c(n){const h=n.querySelector(".as-hero__dither"),c=h&&h.getContext("webgl",{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!c)return;const O=(e,t)=>{const n=c.createShader(e);return c.shaderSource(n,t),c.compileShader(n),n},u=c.createProgram();if(c.attachShader(u,O(c.VERTEX_SHADER,"attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }")),c.attachShader(u,O(c.FRAGMENT_SHADER,r)),c.linkProgram(u),!c.getProgramParameter(u,c.LINK_STATUS))return;c.useProgram(u),c.bindBuffer(c.ARRAY_BUFFER,c.createBuffer()),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW);const b=c.getAttribLocation(u,"p");c.enableVertexAttribArray(b),c.vertexAttribPointer(b,2,c.FLOAT,!1,0,0);const d={};["uRes","uTime","uPtr","uBg","uA","uB","uStrength","uSteps"].forEach(e=>{d[e]=c.getUniformLocation(u,e)}),c.uniform3fv(d.uBg,e(s)),c.uniform3fv(d.uA,e(o)),c.uniform3fv(d.uB,e(i)),c.uniform1f(d.uStrength,a),c.uniform1f(d.uSteps,t),h.classList.add("is-on");let v=0,m=0,f=0,j=-1,p=!0;const l={x:.5,k:0,tx:.5,tk:0};function y(){const e=n.clientWidth<700?2:3,t=Math.ceil(n.clientWidth/e),s=Math.ceil(n.clientHeight/e);h.width=t,h.height=s,h.style.width=t*e+"px",h.style.height=s*e+"px",c.viewport(0,0,t,s),c.uniform2f(d.uRes,t,s),_()}function _(){c.uniform1f(d.uTime,v),c.uniform3f(d.uPtr,l.x,0,l.k),c.drawArrays(c.TRIANGLES,0,3)}function w(e){f=0;const s=m?Math.min(.1,(e-m)/1e3):0;m=e,v+=s;const o=l.x,i=l.k;l.x+=(l.tx-l.x)*.12,l.k+=(l.tk-l.k)*.06;const n=Math.floor(v*t);(n!==j||Math.abs(l.x-o)>1e-4||Math.abs(l.k-i)>1e-4)&&(j=n,_()),p&&!document.hidden?f=requestAnimationFrame(w):m=0}const g=()=>{f||(f=requestAnimationFrame(w))};n.addEventListener("pointermove",e=>{const t=n.getBoundingClientRect();l.tx=(e.clientX-t.left)/t.width,l.tk=1}),n.addEventListener("pointerleave",()=>{l.tk=0}),new ResizeObserver(y).observe(n),new IntersectionObserver(e=>{p=e[0].isIntersecting,p&&g()}).observe(n),document.addEventListener("visibilitychange",()=>{document.hidden||g()}),y(),g()}function n(){document.querySelectorAll(".as-hero").forEach(c)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",n):n()})()