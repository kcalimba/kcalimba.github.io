/* =========================================================================
   Cat Follower 🐱
   A little pink box-cat (inspired by the Face Recognition Study Robot) that
   follows the mouse around the page. Click it for a happy emote!
   Click the podium in the bottom-left corner to send the cat home (it sits
   there quietly); click the podium again to let it follow the mouse.
   On the home page the cat starts perched at the end of the big heading,
   hopping in place, and only starts following the mouse once it's clicked.

   Add to any page with:  <script src="/cat-follower.js" defer></script>
   ========================================================================= */
(function () {
  if (!window.matchMedia) return;
  // Phones/tablets (no mouse): the cat stays on its podium, and tapping it still makes it happy
  const isTouch = window.matchMedia("(hover: none)").matches;
  if (document.getElementById("cat-follower")) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Look & feel (easy to tweak) ---------------- */
  const SIZE      = isTouch ? 42 : 50;    // cat width in px (a bit smaller on phones)
  const OFFSET_X  = 14;    // where the cat sits relative to the cursor
  const OFFSET_Y  = 12;
  const FOLLOW    = reduceMotion ? 1 : 0.18;   // 0–1: how quickly it catches up
  const PINK      = "#f4a7b5";
  const PINK_DARK = "#e48b9c";
  const PINK_LITE = "#f9c3cd";

  /* ---------------- Styles ---------------- */
  const css = `
    #cat-follower{
      position:fixed; left:0; top:0; width:${SIZE}px; z-index:9999;
      cursor:pointer; user-select:none; -webkit-user-select:none;
      opacity:0; transition:opacity .4s ease;
      will-change:transform; filter:drop-shadow(0 4px 6px rgba(0,0,0,.18));
    }
    #cat-follower.cat-visible{ opacity:1 }
    #cat-follower svg{ display:block; width:100%; height:auto; overflow:visible }
    #cat-follower .cat-flip{ transform-origin:50% 50%; transition:transform .25s ease }
    #cat-follower.cat-left .cat-flip{ transform:scaleX(-1) }
    #cat-follower .cat-body{ transform-origin:50% 100% }
    #cat-follower .cat-tail{ transform-origin:96px 40px; transition:transform .2s ease }
    #cat-follower .cat-eyes{ transition:transform .15s ease-out }
    #cat-follower .cat-eye{ transform-box:fill-box; transform-origin:50% 50%; transition:transform .09s ease }
    #cat-follower.cat-blink .cat-eye{ transform:scaleY(.12) }
    #cat-follower .cat-happy-eyes{ opacity:0 }

    /* Perched on the home-page heading: little idle hops */
    #cat-follower.cat-perched .cat-body{ animation:cat-idle-hop 1.8s ease-in-out infinite }
    #cat-follower.cat-tucked{ opacity:0 !important; pointer-events:none }
    @keyframes cat-idle-hop{
      0%,55%,100%{ transform:translateY(0) scale(1,1) }
      62%{ transform:translateY(0) scale(1.06,.93) }
      74%{ transform:translateY(-9px) scale(.97,1.04) }
      86%{ transform:translateY(0) scale(1.04,.96) }
    }

    /* Hovering over the cat: happy eyes (click for hearts + it starts following) */
    #cat-follower:hover .cat-normal-eyes{ opacity:0 }
    #cat-follower:hover .cat-happy-eyes{ opacity:1 }

    /* Happy emote */
    #cat-follower.cat-happy .cat-normal-eyes{ opacity:0 }
    #cat-follower.cat-happy .cat-happy-eyes{ opacity:1 }
    #cat-follower.cat-happy .cat-body{ animation:cat-hop .5s ease 2 }
    #cat-follower.cat-happy .cat-tail{ animation:cat-wag .18s ease-in-out 6 alternate }
    @keyframes cat-hop{
      0%,100%{ transform:translateY(0) scale(1,1) }
      20%{ transform:translateY(0) scale(1.08,.9) }
      50%{ transform:translateY(-14px) scale(.95,1.06) }
      80%{ transform:translateY(0) scale(1.05,.95) }
    }
    @keyframes cat-wag{ from{ transform:rotate(-14deg) } to{ transform:rotate(16deg) } }

    #cat-podium{
      position:fixed; left:18px; bottom:14px; width:${Math.round(SIZE*1.2)}px; z-index:9998;
      cursor:pointer; background:none; border:0; padding:0;
      filter:drop-shadow(0 3px 5px rgba(0,0,0,.2)); transition:transform .15s ease;
    }
    #cat-podium:hover{ transform:translateY(-2px) }
    #cat-podium:focus-visible{ outline:2px solid #ff5f8f; outline-offset:4px; border-radius:8px }
    #cat-podium svg{ display:block; width:100%; height:auto }

    .cat-heart{
      position:fixed; z-index:9999; pointer-events:none; font-size:18px; color:#ff5f8f;
      animation:cat-heart-float 1.1s ease-out forwards;
      text-shadow:0 1px 2px rgba(0,0,0,.15);
    }
    @keyframes cat-heart-float{
      0%{ transform:translate(-50%,0) scale(.4); opacity:0 }
      15%{ opacity:1 }
      100%{ transform:translate(calc(-50% + var(--dx)), -60px) scale(1.15); opacity:0 }
    }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------------- The cat (SVG) ---------------- */
  const cat = document.createElement("div");
  cat.id = "cat-follower";
  cat.setAttribute("role", "button");
  cat.setAttribute("aria-label", "Pink robot cat. Click for a happy emote!");
  cat.title = "Click me!";
  cat.innerHTML = `
  <svg viewBox="0 0 120 112" aria-hidden="true">
    <g class="cat-flip"><g class="cat-body">
      <!-- tail -->
      <g class="cat-tail">
        <rect x="90" y="8" width="13" height="40" rx="6" fill="${PINK}" transform="rotate(32 96 40)"/>
        <rect x="90" y="8" width="5" height="40" rx="2.5" fill="${PINK_LITE}" opacity=".6" transform="rotate(32 96 40)"/>
      </g>
      <!-- ears (little "house" shapes) -->
      <path d="M20 34 L20 22 L33 10 L46 22 L46 34 Z" fill="${PINK}"/>
      <path d="M25 30 L25 24 L33 16 L41 24 L41 30" fill="none" stroke="${PINK_DARK}" stroke-width="2"/>
      <path d="M58 34 L58 22 L71 10 L84 22 L84 34 Z" fill="${PINK}"/>
      <path d="M63 30 L63 24 L71 16 L79 24 L79 30" fill="none" stroke="${PINK_DARK}" stroke-width="2"/>
      <!-- box body: side panel + front face -->
      <path d="M98 30 L110 36 L110 92 L98 98 Z" fill="${PINK_DARK}"/>
      <rect x="10" y="30" width="90" height="68" rx="7" fill="${PINK}"/>
      <rect x="10" y="30" width="90" height="6" rx="3" fill="${PINK_LITE}" opacity=".7"/>
      <!-- OLED screen face -->
      <rect x="19" y="40" width="64" height="44" rx="5" fill="#141414" stroke="#2b2b2b" stroke-width="2"/>
      <g class="cat-eyes">
        <g class="cat-normal-eyes">
          <rect class="cat-eye" x="31" y="51" width="16" height="22" rx="7" ry="8" fill="#f4f4f4"/>
          <rect class="cat-eye" x="55" y="51" width="16" height="22" rx="7" ry="8" fill="#f4f4f4"/>
        </g>
        <g class="cat-happy-eyes" fill="#f4f4f4">
          <!-- happy "squint": rounded tops with a gently curved bottom -->
          <path d="M30 68 Q30 54 39 54 Q48 54 48 68 Q39 64.5 30 68 Z"/>
          <path d="M54 68 Q54 54 63 54 Q72 54 72 68 Q63 64.5 54 68 Z"/>
        </g>
      </g>
      <!-- front paws -->
      <rect x="20" y="90" width="24" height="16" rx="8" fill="${PINK}"/>
      <rect x="58" y="90" width="24" height="16" rx="8" fill="${PINK}"/>
      <rect x="20" y="90" width="24" height="5" rx="2.5" fill="${PINK_LITE}" opacity=".6"/>
      <rect x="58" y="90" width="24" height="5" rx="2.5" fill="${PINK_LITE}" opacity=".6"/>
    </g></g>
  </svg>`;
  document.body.appendChild(cat);

  /* ---------------- The podium (cat's home base, bottom-left) ---------------- */
  const podium = document.createElement("button");
  podium.id = "cat-podium";
  podium.type = "button";
  podium.innerHTML = `
  <svg viewBox="0 0 120 86" aria-hidden="true">
    <!-- black upper section -->
    <path d="M6 16 L6 50 Q60 64 114 50 L114 16 Z" fill="#1c1c1c"/>
    <ellipse cx="60" cy="16" rx="54" ry="12" fill="#2a2a2a"/>
    <ellipse cx="60" cy="16" rx="54" ry="12" fill="none" stroke="#3a3a3a" stroke-width="1.5"/>
    <path d="M6 30 Q60 43 114 30" fill="none" stroke="#3a3a3a" stroke-width="1.2"/>
    <circle cx="40" cy="40" r="1.6" fill="#a03a4a"/>
    <!-- white lower band -->
    <path d="M6 50 L6 72 Q60 86 114 72 L114 50 Q60 64 6 50 Z" fill="#f2f2f2"/>
    <path d="M6 50 Q60 64 114 50" fill="none" stroke="#d6d6d6" stroke-width="1.2"/>
    <circle cx="98" cy="70" r="2.4" fill="#555"/>
  </svg>`;
  document.body.appendChild(podium);

  const body = cat.querySelector(".cat-body");
  const eyes = cat.querySelector(".cat-eyes");

  /* ---------------- Following ---------------- */
  let mouseX = window.innerWidth - 120, mouseY = window.innerHeight - 120;
  let x = mouseX, y = mouseY;
  let hovered = false, started = false, happy = false;

  // Home page: start perched at the end of the big heading until clicked
  const perchEl = isTouch ? null : document.getElementById("hero-title");
  let perched = false;
  function perchSpot(){
    // find the last visible character of the heading
    const walker = document.createTreeWalker(perchEl, NodeFilter.SHOW_TEXT);
    let lastNode = null;
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) lastNode = walker.currentNode;
    if (!lastNode) return null;
    const text = lastNode.nodeValue.replace(/\s+$/, "");
    const range = document.createRange();
    range.setStart(lastNode, Math.max(text.length - 1, 0));
    range.setEnd(lastNode, text.length);
    const r = range.getBoundingClientRect();
    const h = cat.offsetHeight || SIZE;
    const fs = parseFloat(getComputedStyle(perchEl).fontSize) || 40;
    return [r.right + 14, r.bottom - fs * 0.2 - h + 4];   // sit on the text's baseline
  }

  /* Where the cat is, remembered while the visitor clicks between pages:
       "perch"  – sitting on the home-page heading (hasn't been clicked yet)
       "follow" – following the mouse
       "podium" – put away on its podium
     It lives in sessionStorage, so it resets on a new visit (new tab/window):
     the cat then starts back on its perch. */
  function loadState(){ try { return sessionStorage.getItem("catState"); } catch (e) { return null; } }
  function saveState(v){ try { sessionStorage.setItem("catState", v); } catch (e) {} }
  const savedState = loadState();

  let docked = false;
  if (isTouch) docked = true;              // always home on phones/tablets

  function setDocked(v){
    docked = isTouch ? true : v;
    if (docked) setPerched(false);
    if (!isTouch) saveState(v ? "podium" : "follow");
    podium.setAttribute("aria-label", v ? "Let the cat follow your mouse" : "Send the cat to its podium");
    podium.title = v ? "Let the cat out" : "Send the cat home";
    cat.title = v ? "Click me to come back!" : "Click me!";
    cat.classList.add("cat-visible");
    started = true;
  }

  // Where the cat sits when it's home: centered on top of the podium
  function dockSpot(){
    const r = podium.getBoundingClientRect();
    const h = cat.offsetHeight || SIZE;
    return [r.left + (r.width - SIZE) / 2, r.top - h + r.height * 0.22];
  }

  podium.addEventListener("click", () => { if (isTouch) beHappy(); else setDocked(!docked); });
  function setLabels(){
    podium.setAttribute("aria-label", docked ? "Let the cat follow your mouse" : "Send the cat to its podium");
    podium.title = docked ? "Let the cat out" : "Send the cat home";
    cat.title = docked ? "Click me to come back!" : "Click me!";
  }
  function setPerched(v){
    perched = v;
    cat.classList.toggle("cat-perched", v);
    if (!v) cat.classList.remove("cat-tucked");
  }

  // Decide where the cat starts on this page
  let startAs;
  if (isTouch) startAs = "podium";
  else if (!savedState || savedState === "perch") startAs = perchEl ? "perch" : (savedState ? "podium" : "follow");
  else startAs = savedState;               // "follow" or "podium", remembered from the last page

  if (startAs === "perch"){
    // New visit to the home page (or the cat hasn't been clicked yet): sit on the heading
    docked = false; setLabels();
    setPerched(true); saveState("perch");
    const spot = perchSpot();
    if (spot) [x, y] = spot;
    started = true; cat.classList.add("cat-visible");
  }
  else if (startAs === "podium"){
    docked = true; setLabels();
    [x, y] = dockSpot();
    started = true; cat.classList.add("cat-visible");
  }
  else {
    // following: appear by the cursor as soon as the mouse moves
    docked = false; setLabels();
    started = false; cat.classList.remove("cat-visible");
  }

  window.addEventListener("mousemove", e => {
    mouseX = e.clientX; mouseY = e.clientY;
    if (!started){ started = true; x = mouseX + OFFSET_X; y = mouseY + OFFSET_Y; cat.classList.add("cat-visible"); }
  }, { passive:true });

  if (isTouch){
    mouseX = window.innerWidth * 0.6; mouseY = window.innerHeight * 0.4;
    window.addEventListener("touchstart", e => {
      const t = e.touches[0]; if (t){ mouseX = t.clientX; mouseY = t.clientY; }
    }, { passive:true });
    setInterval(() => {                     // idle glances
      mouseX = Math.random() * window.innerWidth;
      mouseY = Math.random() * window.innerHeight * 0.8;
    }, 3500);
  }

  // Stop chasing while the mouse is on the cat, so it can be clicked
  cat.addEventListener("mouseenter", () => hovered = true);
  cat.addEventListener("mouseleave", () => hovered = false);

  function tick(t){
    let tx, ty;
    if (perched){
      const spot = perchSpot();
      cat.classList.toggle("cat-tucked", !spot);
      if (spot){
        [x, y] = spot;                                   // stick to the heading while scrolling
        // hide while the heading is scrolled off screen / under the sticky header
        const header = document.querySelector("header");
        const hb = header ? header.getBoundingClientRect().bottom : 0;
        const hh = cat.offsetHeight || SIZE;
        cat.classList.toggle("cat-tucked", y < hb - hh * 0.3 || y > window.innerHeight);
      }
      tx = x; ty = y;
    }
    else if (docked) [tx, ty] = dockSpot();
    else { tx = mouseX + OFFSET_X; ty = mouseY + OFFSET_Y; }
    if (!perched && (!hovered || docked)){
      x += (tx - x) * FOLLOW;
      y += (ty - y) * FOLLOW;
    }
    // keep fully on screen
    const h = cat.offsetHeight || SIZE;
    const cx = perched ? x : Math.min(Math.max(x, 4), window.innerWidth - SIZE - 4);
    const cy = (docked || perched) ? y : Math.min(Math.max(y, 4), window.innerHeight - h - 4);

    // waddle while walking
    const speed = Math.hypot(tx - x, ty - y);
    const walking = !perched && (docked || !hovered) && !happy && !reduceMotion && speed > 6;
    const wobble = walking ? Math.sin(t / 70) * 6 : 0;
    cat.style.transform = `translate(${cx}px, ${cy}px) rotate(${wobble}deg)`;

    // face the direction of the mouse
    const midX = cx + SIZE / 2;
    if (perched) cat.classList.remove("cat-left");          // perched: always faces right
    else if (mouseX < midX - 30) cat.classList.add("cat-left");
    else if (mouseX > midX + 30) cat.classList.remove("cat-left");

    // eyes look toward the cursor
    const dx = mouseX - midX, dy = mouseY - (cy + h * 0.55);
    const d = Math.hypot(dx, dy) || 1;
    const look = Math.min(d / 120, 1);                 // 0 → 1 as the cursor gets farther away
    const flip = cat.classList.contains("cat-left") ? -1 : 1;
    eyes.style.transform = `translate(${(dx / d) * look * 8 * flip}px, ${(dy / d) * look * 6}px)`;

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------------- Blinking ---------------- */
  (function blink(){
    setTimeout(() => {
      if (!happy){
        cat.classList.add("cat-blink");
        setTimeout(() => cat.classList.remove("cat-blink"), 130);
      }
      blink();
    }, 2500 + Math.random() * 3500);
  })();

  /* ---------------- Happy emote on click ---------------- */
  function spawnHearts(){
    const r = cat.getBoundingClientRect();
    for (let i = 0; i < 5; i++){
      const heart = document.createElement("span");
      heart.className = "cat-heart";
      heart.textContent = "♥";
      heart.style.left = (r.left + r.width * (0.2 + Math.random() * 0.6)) + "px";
      heart.style.top  = (r.top + 6) + "px";
      heart.style.setProperty("--dx", ((Math.random() - 0.5) * 50) + "px");
      heart.style.animationDelay = (i * 0.12) + "s";
      heart.style.fontSize = (14 + Math.random() * 10) + "px";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1600);
    }
  }

  function beHappy(){
    if (happy) return;
    happy = true;
    cat.classList.remove("cat-blink");
    cat.classList.add("cat-happy");
    spawnHearts();
    setTimeout(() => { cat.classList.remove("cat-happy"); happy = false; }, 1400);
  }

  function onCatClick(){
    beHappy();
    if (docked && !isTouch) setDocked(false);   // on the podium? hop off and follow the mouse again
    if (perched){ setPerched(false); saveState("follow"); }   // on the heading? start following the mouse
  }
  cat.addEventListener("click", e => { e.stopPropagation(); onCatClick(); });
  cat.tabIndex = 0;
  cat.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " "){ e.preventDefault(); onCatClick(); }
  });
})();
