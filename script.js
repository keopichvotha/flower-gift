const giftSettings = {
  sender: "VTHA",
  headline: "A Bouquet Just for You",
  message: "May your days always be filled with happiness, love, and beautiful moments."
};

(function initGiftExperience() {
  const openingScreen = document.getElementById("opening-screen");
  const openGiftBtn = document.getElementById("open-gift-btn");
  const giftStage = document.getElementById("gift-stage");
  const bouquetImg = document.getElementById("bouquet-image");
  const messageCard = document.getElementById("message-card");
  const replayBtn = document.getElementById("replay-btn");
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  // Populate editable gift settings
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("opening-headline", giftSettings.headline);
  setText("gift-recipient", giftSettings.recipient);
  setText("gift-headline", giftSettings.headline);
  setText("gift-message", giftSettings.message);
  setText("gift-sender", giftSettings.sender);
  document.title = `${giftSettings.headline} — For ${giftSettings.recipient}`;

  // Fallback to original JPEG if cropped PNG is unavailable
  if (bouquetImg) {
    bouquetImg.addEventListener(
      "error",
      () => {
        const fallback = bouquetImg.dataset.fallback;
        if (fallback && bouquetImg.src !== fallback) {
          bouquetImg.src = fallback;
        }
      },
      { once: true }
    );
  }

  let messageTimer = null;
  let replayTimer = null;

  function revealGift() {
    clearTimeout(messageTimer);
    clearTimeout(replayTimer);

    openingScreen.classList.add("is-hidden");
    giftStage.classList.remove("is-revealed");
    messageCard.classList.remove("is-visible");
    replayBtn.classList.remove("is-visible");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        giftStage.classList.add("is-revealed");
        spawnSparkleBurst();

        messageTimer = setTimeout(() => {
          messageCard.classList.add("is-visible");
        }, 1150);

        replayTimer = setTimeout(() => {
          replayBtn.classList.add("is-visible");
        }, 1850);
      });
    });
  }

  function replayGift() {
    giftStage.classList.remove("is-revealed");
    messageCard.classList.remove("is-visible");
    replayBtn.classList.remove("is-visible");
    openingScreen.classList.remove("is-hidden");
  }

  openGiftBtn?.addEventListener("click", revealGift);
  replayBtn?.addEventListener("click", replayGift);

  // Floating petals & sparkles canvas
  if (!ctx || !canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  const petals = [];
  const sparkles = [];

  const petalColors = ["#f7b8d4", "#e79cc2", "#cbb6ff", "#ffe3f0"];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20,
      size: 5 + Math.random() * 7,
      speedY: 0.65 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.9,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
      alpha: 0.45 + Math.random() * 0.45
    };
  }

  function spawnSparkleBurst() {
    const cx = width * 0.5;
    const cy = height * 0.42;
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 4.4;
      sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        life: 1,
        decay: 0.014 + Math.random() * 0.016,
        size: 2 + Math.random() * 3.5,
        color: i % 2 === 0 ? "#fff0f7" : "#dfd0ff"
      });
    }
  }

  function seedPetals() {
    petals.length = 0;
    const count = Math.min(36, Math.max(16, Math.floor(width / 42)));
    for (let i = 0; i < count; i++) {
      petals.push(createPetal(true));
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(0, -s.size * 1.8);
    ctx.lineTo(s.size * 0.55, -s.size * 0.55);
    ctx.lineTo(s.size * 1.8, 0);
    ctx.lineTo(s.size * 0.55, s.size * 0.55);
    ctx.lineTo(0, s.size * 1.8);
    ctx.lineTo(-s.size * 0.55, s.size * 0.55);
    ctx.lineTo(-s.size * 1.8, 0);
    ctx.lineTo(-s.size * 0.55, -s.size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    if (!prefersReducedMotion) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.phase += 0.02;
        p.x += p.drift + Math.sin(p.phase) * 0.55;
        p.y += p.speedY;
        p.rotation += p.spin;

        if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
          petals[i] = createPetal(false);
        }
        drawPetal(p);
      }
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.97;
      s.vy = s.vy * 0.97 + 0.04;
      s.life -= s.decay;
      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      drawSparkle(s);
    }

    requestAnimationFrame(tick);
  }

  resizeCanvas();
  seedPetals();
  window.addEventListener("resize", () => {
    resizeCanvas();
    seedPetals();
  });
  tick();
})();
