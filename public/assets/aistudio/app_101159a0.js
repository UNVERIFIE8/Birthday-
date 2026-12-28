/* =====================================================================
   HAMJA'S 18TH BIRTHDAY FUN-BOX — INTERACTIVE LOGIC
   3D gift unwrap, confetti cannons, tappable balloons, birthday cake,
   spinning gift wheel, real scratch-off cards, fun quiz, spinning-vinyl
   custom audio player (audio.m4a), polaroid photo wall (photo1-3.jpg),
   scrapbook letter & 18 Islamic du'as!
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_AMEEN = "hamja18_ameen_ids_v3";
  const STORAGE_POPS = "hamja18_balloon_pops_v3";

  const LETTER_PARAGRAPHS = [
    "আসসালামু আলাইকুম বার্থডে বয়! 😄",
    "বিশ্বাসই হচ্ছে না, দেখতে দেখতে তুমি অফিশিয়ালি 18 বছরে পা রাখলে! ছোট্ট হামজা এখন পুরোদস্তুর ‘লেভেল 18’ হিরো! মাশাআল্লাহ।",
    "আজকের দিনটা শুধু হাসি, আনন্দ, কেক আর মজার নয়—বরং নতুন দারুণ সব স্বপ্ন দেখার দিন। পড়াশোনা হোক, ঘোরাঘুরি হোক বা পছন্দের কাজ—সর্বোচ্চ চেষ্টা করে যাও, আর মা-বাবার দোয়াকে সবসময় নিজের সবচেয়ে বড় সুপারপাওয়ার মনে রেখো!",
    "যাই হোক, বিরিয়ানি আর আইসক্রিম ট্রিট কিন্তু স্ক্রিনশট দেখে নেওয়া হবে—পালাতে পারবে না! 😄 আমি সবসময় তোমার পাশে আছি।",
    "আল্লাহ তোমার হায়াতে বরকত দিন, তোমাকে সবসময় সুস্থ, হাসিখুশি ও সফল রাখুন। হ্যাপি 18তম বার্থডে, হামজা! আমীন। 🤲🎉"
  ];

  /* -------------------- HELPERS -------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(Math.floor(sec % 60)).padStart(2, "0");
    return `${m}:${s}`;
  }

  function loadJSON(k, fb) {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; }
  }
  function saveJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* -------------------- TINY UI SFX (POP & SPARKLE) -------------------- */
  let sfxEnabled = true;
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!sfxEnabled) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playPopSfx() {
    if (!sfxEnabled || !audio.paused) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.085);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playSparkleSfx() {
    if (!sfxEnabled || !audio.paused) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    [660, 880, 1100].forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }

  /* -------------------- CONFETTI CANNON CANVAS -------------------- */
  const cCanvas = $("#confettiCanvas");
  const cCtx = cCanvas ? cCanvas.getContext("2d") : null;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const confetti = [];
  let cW = 0, cH = 0, cRaf = null;

  function resizeConfetti() {
    if (!cCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cW = window.innerWidth; cH = window.innerHeight;
    cCanvas.width = Math.floor(cW * dpr);
    cCanvas.height = Math.floor(cH * dpr);
    if (cCtx) cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fireConfetti(x = window.innerWidth / 2, y = window.innerHeight * 0.35, count = 65) {
    if (reducedMotion || !cCtx) return;
    const colors = ["#FF6B6B", "#FFC93C", "#06B694", "#7C5CFF", "#38BDF8", "#EC4899", "#FF9E44"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.8 + Math.random() * 8.2;
      confetti.push({
        x, y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 4.5,
        g: 0.16 + Math.random() * 0.08,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.28,
        color: colors[i % colors.length],
        shape: Math.random() > 0.72 ? "circle" : "rect",
        life: 1,
        decay: 0.008 + Math.random() * 0.008
      });
    }
    if (!cRaf) stepConfetti();
  }

  function megaConfettiCannon() {
    fireConfetti(cW * 0.15, cH * 0.75, 50);
    fireConfetti(cW * 0.85, cH * 0.75, 50);
    setTimeout(() => fireConfetti(cW * 0.5, cH * 0.25, 55), 140);
  }

  function stepConfetti() {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, cW, cH);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > cH + 30) {
        confetti.splice(i, 1);
        continue;
      }
      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
        cCtx.fill();
      } else {
        cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      cCtx.restore();
    }
    if (confetti.length > 0) {
      cRaf = requestAnimationFrame(stepConfetti);
    } else {
      cRaf = null;
    }
  }

  /* -------------------- STATE -------------------- */
  let ameenIds = new Set(loadJSON(STORAGE_AMEEN, []));
  let popCount = Number(loadJSON(STORAGE_POPS, 0)) || 0;
  let giftStep = 0; // 0 = wrapped, 1 = ribbon untied, 2 = opened
  let currentDuaIdx = 0;
  let quoteIdx = 0;
  let quoteTimer = null;

  const audio = $("#customAudio");
  const giftOverlay = $("#giftOverlay");
  const giftBox = $("#giftBox");
  const giftBoxBtn = $("#giftBoxBtn");

  /* -------------------- 1. 3D GIFT BOX UNWRAP -------------------- */
  function handleGiftTap() {
    if (giftStep === 0) {
      giftStep = 1;
      giftBox.classList.add("untying");
      $("#giftStepText").innerHTML = 'ফিতা খোলা হয়ে গেছে! এবার ঢাকনাটা খোলো (<span class="font-en">2/2</span>)';
      $("#giftTapLabel").textContent = "ট্যাপ করে গিফট খোলো! 🎉";
      $("#stepDot2").classList.add("active");
      const r = giftBoxBtn.getBoundingClientRect();
      fireConfetti(r.left + r.width / 2, r.top + r.height / 2, 30);
      playPopSfx();
      return;
    }
    if (giftStep === 1) {
      giftStep = 2;
      giftBox.classList.remove("untying");
      giftBox.classList.add("opening");
      const r = giftBoxBtn.getBoundingClientRect();
      fireConfetti(r.left + r.width / 2, r.top + 60, 85);
      playSparkleSfx();

      setTimeout(() => {
        giftOverlay.classList.add("opened");
        document.body.classList.remove("locked");
        window.scrollTo({ top: 0, behavior: "instant" });
        triggerReveals();
        megaConfettiCannon();
        spawnBalloons(6);
      }, 820);
    }
  }

  function replayGift() {
    giftStep = 0;
    giftBox.classList.remove("untying", "opening");
    $("#giftStepText").innerHTML = 'প্রথমে গিফট বক্সের ফিতাটা খুলে ফেলো (<span class="font-en">1/2</span>)';
    $("#giftTapLabel").textContent = "ট্যাপ করে ফিতা খোলো!";
    $("#stepDot2").classList.remove("active");
    giftOverlay.classList.remove("opened");
    document.body.classList.add("locked");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* -------------------- 2. FLOATING TAPPABLE BALLOONS -------------------- */
  const balloonColors = ["#FF6B6B", "#FFC93C", "#06B694", "#7C5CFF", "#38BDF8", "#EC4899", "#FF9E44"];

  function spawnBalloons(count = 5) {
    if (reducedMotion) return;
    const host = $("#floatingBalloons");
    if (!host) return;
    for (let i = 0; i < count; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "balloon";
      const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
      b.style.setProperty("--bc", color);
      b.style.setProperty("--dur", `${11 + Math.random() * 8}s`);
      b.style.left = `${6 + Math.random() * 84}%`;
      b.style.animationDelay = `${i * 0.45}s`;
      b.setAttribute("aria-label", "বেলুন ফাটান");

      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (b.classList.contains("popped")) return;
        const rect = b.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        b.classList.add("popped");
        playPopSfx();
        fireConfetti(cx, cy, 24);

        popCount += 1;
        saveJSON(STORAGE_POPS, popCount);
        $("#popCountText").textContent = String(popCount);

        const word = document.createElement("span");
        word.className = "pop-word";
        word.style.left = `${cx}px`;
        word.style.top = `${cy}px`;
        word.style.setProperty("--pc", color);
        const list = window.BALLOON_COMPLIMENTS || ["ইয়েই! 🎉"];
        word.textContent = list[Math.floor(Math.random() * list.length)];
        document.body.appendChild(word);
        setTimeout(() => word.remove(), 1200);
        setTimeout(() => b.remove(), 220);
      });

      b.addEventListener("animationend", (e) => {
        if (e.animationName === "balloonRise") b.remove();
      });

      host.appendChild(b);
    }
  }

  /* -------------------- 3. MILESTONES -------------------- */
  function updateMilestones() {
    const birthUtc = Date.UTC(2008, 11, 28);
    const bdayUtc = Date.UTC(2026, 11, 28);
    const days = Math.round((bdayUtc - birthUtc) / 86400000);
    $("#statYears").textContent = "18";
    $("#statMonths").textContent = String(18 * 12);
    $("#statDays").textContent = days.toLocaleString("en-US");
    $("#popCountText").textContent = String(popCount);
  }

  /* -------------------- 4. CUSTOM AUDIO PLAYER (audio.m4a) -------------------- */
  function setPlayingUI(isPlaying) {
    [$("#mainPlayBtn"), $("#miniPlayBtn")].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle("playing", isPlaying);
      btn.setAttribute("aria-pressed", String(isPlaying));
      $(".icon-play", btn).classList.toggle("hidden", isPlaying);
      $(".icon-pause", btn).classList.toggle("hidden", !isPlaying);
    });
    $("#vinylDisc").classList.toggle("spinning", isPlaying);
    $("#waveform").classList.toggle("playing", isPlaying);
    $("#miniBars").classList.toggle("playing", isPlaying);

    const chip = $("#audioStatusChip");
    if (isPlaying) {
      chip.textContent = "বাজছে 🎶";
      chip.classList.add("live");
    } else {
      chip.textContent = "ট্যাপ করে চালাও!";
      chip.classList.remove("live");
    }
  }

  audio.addEventListener("loadedmetadata", () => {
    $("#audioDuration").textContent = fmtTime(audio.duration);
    $("#audioSeekBar").max = String(audio.duration || 100);
  });

  audio.addEventListener("timeupdate", () => {
    const cur = audio.currentTime || 0;
    const dur = audio.duration || 0;
    $("#audioCurrentTime").textContent = fmtTime(cur);
    if (dur > 0) {
      $("#audioSeekBar").value = String(cur);
      const pct = Math.min(100, (cur / dur) * 100);
      $("#audioSeekBar").style.background = `linear-gradient(90deg, #FFE66D ${pct}%, rgba(255,255,255,0.22) ${pct}%)`;
    }
    $("#miniTime").textContent = dur > 0 ? `${fmtTime(cur)} / ${fmtTime(dur)}` : fmtTime(cur);
  });

  audio.addEventListener("play", () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));
  audio.addEventListener("ended", () => {
    setPlayingUI(false);
    audio.currentTime = 0;
    fireConfetti(cW / 2, cH * 0.3, 45);
    showToast("অডিও বার্তাটি শেষ হলো! 🎉");
  });

  function toggleAudio() {
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => showToast("আরেকবার ট্যাপ করে প্লে করো!"));
      }
    } else {
      audio.pause();
    }
  }

  function updateMiniPlayer() {
    const rect = $("#audioCard").getBoundingClientRect();
    const opened = giftOverlay.classList.contains("opened");
    $("#miniPlayer").classList.toggle("visible", opened && rect.bottom < 70);
  }

  /* -------------------- 5. BIRTHDAY CAKE CANDLES -------------------- */
  const blownSet = new Set();

  function updateCakeState() {
    const allOut = blownSet.size === 3;
    $("#cakeWishPop").classList.toggle("hidden", !allOut);
    $("#relightBtn").classList.toggle("hidden", blownSet.size === 0);
    $("#blowAllBtn").classList.toggle("hidden", allOut);
  }

  function blowCandle(idx) {
    const btn = $(`.candle-btn[data-candle="${idx}"]`);
    if (!btn || blownSet.has(idx)) return;
    blownSet.add(idx);
    btn.classList.add("out");
    const r = btn.getBoundingClientRect();
    fireConfetti(r.left + r.width / 2, r.top, 20);
    playPopSfx();
    if (blownSet.size === 3) {
      playSparkleSfx();
      megaConfettiCannon();
      showToast("ইয়েই! সব মোমবাতি নিভে গেছে — উইশ করো! 🎉");
    }
    updateCakeState();
  }

  function blowAllCandles() {
    [0, 1, 2].forEach((i, n) => setTimeout(() => blowCandle(i), n * 160));
  }

  function relightCandles() {
    blownSet.clear();
    $$(".candle-btn").forEach((b) => b.classList.remove("out"));
    updateCakeState();
    showToast("মোমবাতি আবার জ্বালানো হলো! 🔥");
  }

  /* -------------------- 6. SPIN THE GIFT WHEEL -------------------- */
  let wheelRotation = 0;
  let spinning = false;

  function buildWheelLabels() {
    const disc = $("#wheelDisc");
    if (!disc || !window.WHEEL_PRIZES) return;
    disc.innerHTML = window.WHEEL_PRIZES.map((p, i) => {
      const deg = i * 45 + 22.5 - 90;
      return `<span class="wheel-label" style="transform: rotate(${deg}deg) translateY(-50%);">${p.label}</span>`;
    }).join("");
  }

  function spinWheel() {
    if (spinning || !window.WHEEL_PRIZES) return;
    spinning = true;
    $("#spinWheelBtn").disabled = true;
    $("#wheelResult").classList.add("hidden");

    const prizes = window.WHEEL_PRIZES;
    const slice = 360 / prizes.length;
    const winIdx = Math.floor(Math.random() * prizes.length);
    const targetMod = (360 - (winIdx * slice + slice / 2)) % 360;
    const currentMod = wheelRotation % 360;
    const delta = 360 * 5 + ((targetMod - currentMod + 360) % 360);
    wheelRotation += delta;

    $("#wheelDisc").style.transform = `rotate(${wheelRotation}deg)`;
    playPopSfx();

    setTimeout(() => {
      spinning = false;
      $("#spinWheelBtn").disabled = false;
      const prize = prizes[winIdx];
      $("#wheelResEmoji").textContent = prize.label.split(" ").pop();
      $("#wheelResTitle").textContent = prize.title;
      $("#wheelResNote").textContent = prize.note;
      $("#wheelResult").classList.remove("hidden");
      playSparkleSfx();
      const r = $("#wheelDisc").getBoundingClientRect();
      fireConfetti(r.left + r.width / 2, r.top + r.height / 2, 65);
    }, 4300);
  }

  /* -------------------- 7. SCRATCH-OFF SURPRISE CARDS -------------------- */
  let currentScratchIdx = 0;
  let scratching = false;
  let scratchDone = false;

  function loadScratchCard(idx) {
    currentScratchIdx = idx;
    scratchDone = false;
    const data = window.SCRATCH_CARDS[idx];
    $("#scEmoji").textContent = data.emoji;
    $("#scTitle").textContent = data.title;
    $("#scNote").textContent = data.note;
    $("#scPct").textContent = "ঘষা হয়েছে: 0%";
    $$(".sc-tab").forEach((t, i) => t.classList.toggle("active", i === idx));

    const cvs = $("#scratchCanvas");
    const box = $("#scratchBox");
    cvs.classList.remove("done");
    const rect = box.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 360));
    const h = Math.max(170, Math.round(rect.height || 196));
    cvs.width = w;
    cvs.height = h;
    const ctx = cvs.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (idx === 0) { grad.addColorStop(0, "#FF9E44"); grad.addColorStop(0.5, "#FFD447"); grad.addColorStop(1, "#FF6B6B"); }
    else if (idx === 1) { grad.addColorStop(0, "#7C5CFF"); grad.addColorStop(0.5, "#C850C0"); grad.addColorStop(1, "#38BDF8"); }
    else { grad.addColorStop(0, "#06B694"); grad.addColorStop(0.5, "#38BDF8"); grad.addColorStop(1, "#7C5CFF"); }

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px 'Hind Siliguri', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✨ এখানে আঙুল দিয়ে ঘষো! ✨", w / 2, h / 2);
  }

  function scratchAt(clientX, clientY) {
    if (scratchDone) return;
    const cvs = $("#scratchCanvas");
    const rect = cvs.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * cvs.width;
    const y = ((clientY - rect.top) / rect.height) * cvs.height;
    const ctx = cvs.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    checkScratchProgress();
  }

  function checkScratchProgress() {
    const cvs = $("#scratchCanvas");
    const ctx = cvs.getContext("2d");
    const data = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 64) {
      total++;
      if (data[i] < 120) cleared++;
    }
    const pct = Math.min(100, Math.round((cleared / total) * 100));
    $("#scPct").textContent = `ঘষা হয়েছে: ${pct}%`;
    if (pct >= 45 && !scratchDone) {
      revealScratchAll();
    }
  }

  function revealScratchAll() {
    scratchDone = true;
    $("#scratchCanvas").classList.add("done");
    $("#scPct").textContent = "সারপ্রাইজ আনলকড! 🎉";
    playSparkleSfx();
    const r = $("#scratchBox").getBoundingClientRect();
    fireConfetti(r.left + r.width / 2, r.top + r.height / 2, 55);
  }

  /* -------------------- 8. PLAYFUL FUN QUIZ -------------------- */
  let quizIdx = 0;
  let quizLocked = false;

  function renderQuiz() {
    const host = $("#quizCard");
    if (!host || !window.FUN_QUIZ) return;
    if (quizIdx >= window.FUN_QUIZ.length) {
      host.innerHTML = `
        <div class="q-done-badge">🏆🎉</div>
        <h3 class="q-question"><span class="font-en">100/100</span>! হামজা অফিশিয়ালি আল্ট্রা-কুল <span class="font-en">18</span>!</h3>
        <p style="margin:0 0 16px;color:var(--ink-soft);">সার্টিফিকেট: <strong>লেভেল <span class="font-en">18</span> চ্যাম্পিয়ন ভাই!</strong> মাশাআল্লাহ সবসময় এভাবেই হাসিখুশি থেকো।</p>
        <button id="restartQuizBtn" class="fun-pill-btn btn-violet" type="button">আবার খেলো ↺</button>
      `;
      $("#restartQuizBtn").addEventListener("click", () => {
        quizIdx = 0; quizLocked = false; renderQuiz();
      });
      return;
    }

    const q = window.FUN_QUIZ[quizIdx];
    host.innerHTML = `
      <span class="q-progress">প্রশ্ন <span class="font-en">${quizIdx + 1} / ${window.FUN_QUIZ.length}</span></span>
      <h3 class="q-question">${q.question}</h3>
      <div class="q-options">
        ${q.options.map((o, i) => `<button type="button" class="q-opt-btn" data-opt="${i}">${o.text}</button>`).join("")}
      </div>
      <div id="qReactionBox"></div>
    `;

    $$(".q-opt-btn", host).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizLocked) return;
        quizLocked = true;
        btn.classList.add("picked");
        const opt = q.options[Number(btn.dataset.opt)];
        playPopSfx();
        const r = btn.getBoundingClientRect();
        fireConfetti(r.left + r.width / 2, r.top, 26);
        $("#qReactionBox").innerHTML = `
          <div class="q-reaction">${opt.reply}</div>
          <div style="margin-top:12px;">
            <button id="nextQuizBtn" class="fun-pill-btn btn-coral" type="button">${quizIdx === window.FUN_QUIZ.length - 1 ? "ফলাফল দেখো 🏆" : "পরের প্রশ্ন →"}</button>
          </div>
        `;
        $("#nextQuizBtn").addEventListener("click", () => {
          quizIdx++; quizLocked = false; renderQuiz();
          if (quizIdx >= window.FUN_QUIZ.length) megaConfettiCannon();
        });
      });
    });
  }

  /* -------------------- 9. ISLAMIC QUOTES & 18 DU'AS -------------------- */
  function renderQuote() {
    const q = window.HAMJA_QUOTES[quoteIdx];
    $("#mqArabic").textContent = q.arabic;
    $("#mqText").textContent = q.text;
    $("#mqSource").textContent = `— ${q.source}`;
  }

  function nextQuote(step = 1) {
    quoteIdx = (quoteIdx + step + window.HAMJA_QUOTES.length) % window.HAMJA_QUOTES.length;
    renderQuote();
  }

  const tileColors = ["#FFF3CC", "#FFE4EC", "#D8FAF2", "#EFE9FF", "#E0F2FE", "#FFEDD5"];

  function renderDuasGrid() {
    const grid = $("#duasGrid");
    if (!grid || !window.HAMJA_DUAS) return;
    grid.innerHTML = window.HAMJA_DUAS.map((d, i) => {
      const prayed = ameenIds.has(d.id);
      const bg = tileColors[i % tileColors.length];
      return `
        <button type="button" class="dua-tile ${prayed ? "prayed" : ""}" style="--tile-bg:${bg}" data-dua-idx="${i}">
          <span class="dt-num">${d.id}</span>
          <span class="dt-title">${d.title}</span>
          <span class="dt-status">${prayed ? "আমীন ✓" : "পড়ো ✨"}</span>
        </button>
      `;
    }).join("");

    const total = window.HAMJA_DUAS.length;
    const count = ameenIds.size;
    $("#duaBarFill").style.width = `${(count / total) * 100}%`;
    $("#duaBarText").textContent = `${count}/${total}`;
    $("#duaProgressTitle").innerHTML = count === total
      ? `মাশাআল্লাহ! <span class="font-en">${total}</span>টি দোয়াই সম্পন্ন!`
      : `<span class="font-en">${count}</span>টি দোয়া পড়া হয়েছে`;
    $("#duaProgressSub").innerHTML = count === total
      ? "আল্লাহ সবগুলো দোয়া কবুল করুন"
      : `আরও <span class="font-en">${total - count}</span>টি গিফট কার্ড বাকি`;
    $("#allDoneBanner").classList.toggle("hidden", count !== total);
  }

  function openDuaModal(idx) {
    currentDuaIdx = (idx + window.HAMJA_DUAS.length) % window.HAMJA_DUAS.length;
    const d = window.HAMJA_DUAS[currentDuaIdx];
    const prayed = ameenIds.has(d.id);
    $("#modalDuaNum").innerHTML = `দোয়া <span class="font-en">${d.id}</span>`;
    $("#modalDuaCat").textContent = d.category;
    $("#modalDuaTitle").textContent = d.title;
    $("#modalDuaArabic").textContent = d.arabic;
    $("#modalDuaPronounce").textContent = d.pronounce;
    $("#modalDuaMeaning").textContent = d.meaning;
    $("#modalDuaRef").textContent = `উৎস: ${d.ref}`;
    $("#modalDuaNote").textContent = d.note;
    $("#modalAmeenBtn").classList.toggle("prayed", prayed);
    $("#modalAmeenText").textContent = prayed ? "আমীন বলা হয়েছে ✓" : "আমীন বলুন ✦";
    $("#duaModal").classList.remove("hidden");
  }

  function closeDuaModal() {
    $("#duaModal").classList.add("hidden");
  }

  function toggleAmeen() {
    const d = window.HAMJA_DUAS[currentDuaIdx];
    const btn = $("#modalAmeenBtn");
    const r = btn.getBoundingClientRect();
    if (!ameenIds.has(d.id)) {
      ameenIds.add(d.id);
      saveJSON(STORAGE_AMEEN, Array.from(ameenIds));
      fireConfetti(r.left + r.width / 2, r.top, 30);
      playSparkleSfx();
      if (ameenIds.size === window.HAMJA_DUAS.length) {
        megaConfettiCannon();
        showToast("মাশাআল্লাহ! 18টি দোয়াই সম্পন্ন! 🎉");
      } else {
        showToast(`আমীন! (${ameenIds.size}/${window.HAMJA_DUAS.length})`);
      }
    } else {
      fireConfetti(r.left + r.width / 2, r.top, 16);
      showToast("আল্লাহ কবুল করুন — আমীন!");
    }
    btn.classList.add("prayed");
    $("#modalAmeenText").textContent = "আমীন বলা হয়েছে ✓";
    renderDuasGrid();
  }

  /* -------------------- 10. LETTER & CLEAN LIGHTBOX -------------------- */
  function renderLetter() {
    $("#letterBody").innerHTML = LETTER_PARAGRAPHS.map((p) => `<p>${p}</p>`).join("");
  }

  function openLightbox(slot) {
    const img = $(`[data-slot-img="${slot}"]`);
    const cap = $(`#caption${slot}`);
    if (!img) return;
    $("#lightboxImg").src = img.src;
    $("#lightboxCaption").textContent = cap ? cap.textContent : "";
    $("#photoLightbox").classList.remove("hidden");
  }

  /* -------------------- 11. SCROLL REVEALS -------------------- */
  let obs = null;
  function triggerReveals() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in-view")); return;
    }
    if (obs) obs.disconnect();
    obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in-view"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    els.forEach((e) => obs.observe(e));
  }

  /* -------------------- BIND EVENTS -------------------- */
  function bindEvents() {
    giftBoxBtn.addEventListener("click", handleGiftTap);
    $("#replayGiftBtn").addEventListener("click", replayGift);
    $("#footerReplayBtn").addEventListener("click", replayGift);

    $("#sfxToggleBtn").addEventListener("click", () => {
      sfxEnabled = !sfxEnabled;
      $("#sfxIcon").textContent = sfxEnabled ? "🔊" : "🔇";
      showToast(sfxEnabled ? "পপ সাউন্ড চালু!" : "পপ সাউন্ড বন্ধ!");
    });

    $("#heroConfettiBtn").addEventListener("click", () => { megaConfettiCannon(); playSparkleSfx(); showToast("বুম! হ্যাপি 18তম বার্থডে! 🎊"); });
    $("#footerConfettiBtn").addEventListener("click", () => { megaConfettiCannon(); playSparkleSfx(); showToast("সেলিব্রেশন অন! 🎉"); });
    $("#celebrateDoneBtn").addEventListener("click", () => { megaConfettiCannon(); playSparkleSfx(); });
    $("#spawnBalloonsBtn").addEventListener("click", () => { spawnBalloons(6); showToast("বেলুনে ট্যাপ করে ফাটাও! 🎈"); });
    $("#balloonCounterPill").addEventListener("click", () => { spawnBalloons(4); showToast("আরও বেলুন এলো — ফাটাও! 🎈"); });

    // Audio
    $("#mainPlayBtn").addEventListener("click", toggleAudio);
    $("#miniPlayBtn").addEventListener("click", toggleAudio);
    $("#audioRewindBtn").addEventListener("click", () => { if (audio.duration) audio.currentTime = Math.max(0, audio.currentTime - 10); });
    $("#audioRestartBtn").addEventListener("click", () => { audio.currentTime = 0; if (audio.paused) toggleAudio(); });
    $("#audioSeekBar").addEventListener("input", () => { if (audio.duration > 0) audio.currentTime = Number($("#audioSeekBar").value); });

    // Cake
    $$(".candle-btn").forEach((b) => b.addEventListener("click", () => blowCandle(Number(b.dataset.candle))));
    $("#blowAllBtn").addEventListener("click", blowAllCandles);
    $("#relightBtn").addEventListener("click", relightCandles);

    // Wheel
    $("#spinWheelBtn").addEventListener("click", spinWheel);
    $("#wheelCenterBtn").addEventListener("click", spinWheel);

    // Scratch card
    $$(".sc-tab").forEach((t) => t.addEventListener("click", () => loadScratchCard(Number(t.dataset.scIdx))));
    const scCvs = $("#scratchCanvas");
    scCvs.addEventListener("pointerdown", (e) => { scratching = true; scCvs.setPointerCapture(e.pointerId); scratchAt(e.clientX, e.clientY); });
    scCvs.addEventListener("pointermove", (e) => { if (scratching) scratchAt(e.clientX, e.clientY); });
    scCvs.addEventListener("pointerup", () => { scratching = false; });
    scCvs.addEventListener("pointercancel", () => { scratching = false; });
    $("#scRevealAllBtn").addEventListener("click", revealScratchAll);
    $("#scResetBtn").addEventListener("click", () => loadScratchCard(currentScratchIdx));

    // Quotes & Du'as
    $("#prevQuoteBtn").addEventListener("click", () => { nextQuote(-1); clearInterval(quoteTimer); });
    $("#nextQuoteBtn").addEventListener("click", () => { nextQuote(1); clearInterval(quoteTimer); });
    $("#duasGrid").addEventListener("click", (e) => {
      const t = e.target.closest(".dua-tile"); if (t) openDuaModal(Number(t.dataset.duaIdx));
    });
    $("#openNextDuaBtn").addEventListener("click", () => {
      const i = window.HAMJA_DUAS.findIndex((d) => !ameenIds.has(d.id));
      openDuaModal(i >= 0 ? i : 0);
    });
    $("#closeDuaModalBtn").addEventListener("click", closeDuaModal);
    $("#duaModal").addEventListener("click", (e) => { if (e.target === $("#duaModal")) closeDuaModal(); });
    $("#modalPrevBtn").addEventListener("click", () => openDuaModal(currentDuaIdx - 1));
    $("#modalNextBtn").addEventListener("click", () => openDuaModal(currentDuaIdx + 1));
    $("#modalAmeenBtn").addEventListener("click", toggleAmeen);

    // Polaroids & lightbox
    $$(".polaroid-frame").forEach((b) => b.addEventListener("click", () => openLightbox(Number(b.dataset.slot))));
    $("#closeLightboxBtn").addEventListener("click", () => $("#photoLightbox").classList.add("hidden"));
    $("#photoLightbox").addEventListener("click", (e) => { if (e.target === $("#photoLightbox")) $("#photoLightbox").classList.add("hidden"); });

    window.addEventListener("scroll", () => {
      $("#topBar").classList.toggle("scrolled", window.scrollY > 18);
      updateMiniPlayer();
    }, { passive: true });
    window.addEventListener("resize", () => {
      resizeConfetti();
      if (!scratchDone) loadScratchCard(currentScratchIdx);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeDuaModal(); $("#photoLightbox").classList.add("hidden"); }
    });
  }

  function init() {
    resizeConfetti();
    updateMilestones();
    buildWheelLabels();
    loadScratchCard(0);
    renderQuiz();
    renderQuote();
    quoteTimer = setInterval(() => nextQuote(1), 6000);
    renderDuasGrid();
    renderLetter();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
