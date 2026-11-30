import { t } from './i18n.mjs';
// Adapted from transitions.dev; original source and license retained in references/upstream.
// One clear routine per .t-clear. Reads timing/geometry from the
// CSS variables each call so live tweaks apply without a reload.
export const inputValueRestored = 'ilia:input-restored';

export function restoreInputValue(input, value) {
  if (input.value === value) return;
  input.value = value;
  input.dispatchEvent(new Event(inputValueRestored));
}

const num = (name, fb) => {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fb;
};
// Minimal cubic-bezier(x1,y1,x2,y2) sampler so JS easing matches CSS.
function bezier(str) {
  const m = String(str).match(/cubic-bezier\(([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  if (!m) return (t) => t;
  const [x1, y1, x2, y2] = m.slice(1).map(parseFloat);
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i++) {
      const dx = ((ax * s + bx) * s + cx) * s - t;
      const d = (3 * ax * s + 2 * bx) * s + cx;
      if (Math.abs(dx) < 1e-6 || d === 0) break;
      s -= dx / d;
    }
    return ((ay * s + by) * s + cy) * s;
  };
}

export function decorateClearInputs(){
 const root = document.documentElement;
 document.querySelectorAll('input[type="text"],input[type="url"],input[type="search"],input:not([type])').forEach(input=>{
 if(input.dataset.clearBound)return;input.dataset.clearBound='true';
 const wrap=document.createElement('span');wrap.className='t-clear';input.before(wrap);wrap.append(input);
 for(const name of ['mirror','placeholder','glow']){const el=document.createElement('span');el.className='t-clear-'+name;el.setAttribute('aria-hidden','true');wrap.append(el);}
 const clear=document.createElement('button');clear.className='t-clear-btn';clear.type='button';clear.setAttribute('aria-label',t('清空输入'));clear.textContent=t('清空');wrap.append(clear);
 wrap.querySelector('.t-clear-placeholder').textContent=input.placeholder;


  const mirror = wrap.querySelector(".t-clear-mirror");
  const phold  = wrap.querySelector(".t-clear-placeholder");
  const glow   = wrap.querySelector(".t-clear-glow");
  const btn    = wrap.querySelector(".t-clear-btn");
  const canvas = document.createElement("canvas").getContext("2d");
  let clearing = false;
  let frame = 0;

  function finishAnimation() {
    cancelAnimationFrame(frame);
    frame = 0;
    clearing = false;
    wrap.classList.remove("is-clearing");
    mirror.style.cssText = "";
    mirror.textContent = "";
    phold.style.cssText = "";
    glow.style.opacity = "0";
    glow.style.background = "";
  }

  const sync = () => {
    const has = input.value.length > 0;
    wrap.classList.toggle("has-value", has);
    btn.disabled = !has;
    if (has) {
      if (clearing) finishAnimation();
      mirror.textContent = input.value.replace(/ /g, "\u00a0");
    }
  };

  function buildGlow(text) {
    canvas.font = getComputedStyle(input).font;
    const isDark = root.getAttribute("data-theme") === "dark";
    const rgb = isDark ? "255,255,255" : "0,0,0";
    const w = wrap.clientWidth || 280;
    const padLeft = parseFloat(getComputedStyle(input).paddingLeft) || 12;
    const spread = num("--glow-spread", 1.5);
    const layers = [];
    let x = 0;
    text.split(/(\s+)/).forEach((seg) => {
      const segW = canvas.measureText(seg).width;
      if (seg.trim()) {
        const cx = padLeft + x + segW / 2;
        const hw = Math.max(segW * 0.45, 8) * spread;
        [[0, 0.8, 7, 0.22], [hw * 0.45, 0.55, 8, 0.18],
         [-hw * 0.4, 0.65, 6, 0.16], [hw * 0.15, 0.9, 5, 0.14]]
          .forEach(([dx, rwm, rh, a]) => {
            const lx = (((cx + dx) / w) * 100).toFixed(2);
            layers.push(
              `radial-gradient(ellipse ${Math.max(hw * rwm, 2).toFixed(1)}px ${rh}px at ${lx}% 100%, rgba(${rgb},${a}), transparent)`
            );
          });
      }
      x += segW;
    });
    return layers.join(", ");
  }

  function clearWithAnimation() {
    if (clearing || !input.value) return;
    input.focus({ preventScroll: true });
    const previousText = input.value.replace(/ /g, "\u00a0");
    input.value = "";
    input.dispatchEvent(new Event('input',{bubbles:true}));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    clearing = true;
    mirror.textContent = previousText;

    const total = num("--clear-dur", 1000);
    const outDur = num("--clear-out-dur", 400);
    const inDur  = num("--clear-in-dur", 400);
    const outFly = num("--clear-out-fly", 12);
    const inFly  = num("--clear-in-fly", 12);
    const blur   = num("--clear-blur", 2);
    const delay  = num("--glow-delay", 50);
    const peakAt = num("--glow-peak-at", 0.15);
    const gOp    = num("--glow-opacity", 0.42);
    const easeOut = bezier(getComputedStyle(root).getPropertyValue("--clear-out-ease").trim()||"cubic-bezier(0.22,1,0.36,1)");
    const easeIn  = bezier(getComputedStyle(root).getPropertyValue("--clear-in-ease").trim()||"cubic-bezier(0.22,1,0.36,1)");

    wrap.classList.add("is-clearing");
    glow.style.background = buildGlow(mirror.textContent);
    glow.style.opacity = "0";
    phold.style.transform = `translateY(-${inFly}px)`;
    phold.style.opacity = "0.9";
    phold.style.filter = `blur(${blur}px)`;

    const t0 = performance.now();
    (function tick(now) {
      const el = now - t0;
      const eo = easeOut(Math.min(1, el / outDur));
      mirror.style.transform = `translateY(${(eo * outFly).toFixed(1)}px)`;
      mirror.style.opacity = (1 - eo).toFixed(3);
      mirror.style.filter = `blur(${(eo * blur).toFixed(1)}px)`;

      const ei = easeIn(Math.min(1, el / inDur));
      phold.style.transform = `translateY(${(-inFly + ei * inFly).toFixed(1)}px)`;
      phold.style.opacity = (0.9 + ei * 0.1).toFixed(3);
      phold.style.filter = `blur(${(blur - ei * blur).toFixed(1)}px)`;

      let g = 0;
      if (el > delay) {
        const gp = Math.min(1, (el - delay) / Math.max(1, total - delay));
        g = gp < peakAt ? gp / peakAt : 1 - (gp - peakAt) / (1 - peakAt);
      }
      glow.style.opacity = (g * gOp).toFixed(3);

      if (el < total) frame = requestAnimationFrame(tick);
      else finishAnimation();
    })(performance.now());
  }

  const keep = (e) => { if (document.activeElement === input) e.preventDefault(); };
  btn.addEventListener("pointerdown", keep);
  btn.addEventListener("mousedown", keep);
  btn.addEventListener("click", clearWithAnimation);
  input.addEventListener("input", sync);
  input.addEventListener(inputValueRestored, sync);
  sync();
});

}
