"use client";
import { useEffect } from "react";
export default function Invitation({ bride = false }) {
  const first = bride ? "Sahana" : "Vishal";
  const second = bride ? "Vishal" : "Sahana";
  const family = bride ? "Araksali" : "Kodagali";
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const $ = (s) => document.querySelector(s),
      pages = [...document.querySelectorAll(".page")],
      audio = $("#bgm");
    let cur = 0,
      opened = false,
      openedAt = 0,
      musicPreference = true,
      musicStarted = false,
      pageAway = false;
    const date = new Date("2027-01-04T12:32:00+05:30");
    const fmt = (x) => x.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    $("#cal").href =
      "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent(`${first} & ${second} Wedding`) +
      "&dates=" +
      fmt(date) +
      "/" +
      fmt(new Date(+date + 4 * 36e5)) +
      "&location=" +
      encodeURIComponent("Shri Pramodatma Sabha Bhavana, Hubballi");
    function tick() {
      let s = Math.max(0, Math.floor((date - Date.now()) / 1000));
      $("#count").innerHTML = [
        ["Days", s / 86400],
        ["Hours", (s % 86400) / 3600],
        ["Mins", (s % 3600) / 60],
        ["Secs", s % 60],
      ]
        .map(
          ([n, v]) =>
            `<div><b>${String(Math.floor(v)).padStart(2, "0")}</b><span>${n}</span></div>`,
        )
        .join("");
    }
    tick();
    const countdownTimer = setInterval(tick, 1000);
    function reflect() {
      const active = !audio.paused;
      $("#snd").classList.toggle("playing", active);
      $("#snd").firstChild.textContent = active ? "♫" : "♪";
      $("#snd").setAttribute(
        "aria-label",
        active ? "Pause music" : "Play music",
      );
    }
    function canPlay() {
      return (
        musicStarted &&
        musicPreference &&
        !pageAway &&
        !document.hidden &&
        document.hasFocus() &&
        !signal.aborted
      );
    }
    function syncMusic() {
      if (!canPlay()) {
        audio.pause();
        return;
      }
      if (audio.paused)
        audio
          .play()
          .then(() => {
            if (!canPlay()) audio.pause();
            reflect();
          })
          .catch(() => {});
    }
    $("#snd").addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        if (audio.paused) {
          musicStarted = true;
          musicPreference = true;
          syncMusic();
        } else {
          musicPreference = false;
          audio.pause();
        }
        reflect();
      },
      { signal },
    );
    audio.addEventListener(
      "play",
      () => {
        if (!canPlay()) audio.pause();
        reflect();
      },
      { signal },
    );
    audio.addEventListener("pause", reflect, { signal });
    document.addEventListener("visibilitychange", syncMusic, { signal });
    window.addEventListener("blur", () => audio.pause(), { signal });
    window.addEventListener("focus", syncMusic, { signal });
    window.addEventListener(
      "pagehide",
      () => {
        pageAway = true;
        audio.pause();
      },
      { signal },
    );
    window.addEventListener(
      "pageshow",
      () => {
        pageAway = false;
        syncMusic();
      },
      { signal },
    );
    function go(n) {
      if (n > 0 && !opened) return;
      const previous = cur;
      cur = Math.max(0, Math.min(pages.length - 1, n));
      if (cur === 1 && previous !== 1) shower();
      pages.forEach((p, i) => p.classList.toggle("active", i === cur));
      [...$("#dots").children].forEach((b, i) =>
        b.classList.toggle("on", i === cur),
      );
      $("#hint").textContent =
        cur === 0 && !opened
          ? "Tap anywhere to open"
          : cur === pages.length - 1
            ? "With love, always"
            : "Tap anywhere to continue";
    }
    function replay() {
      sparks = [];
      opened = false;
      $("#env").classList.remove("open");
      $("#tip").textContent = "Tap the seal to open";
      $("#welcomeSub").classList.remove("revealed");
      go(0);
    }
    function openEnv() {
      if (opened) return;
      opened = true;
      openedAt = Date.now();
      $("#env").classList.add("open");
      $("#tip").textContent = "Welcome ✨";
      $("#welcomeSub").classList.add("revealed");
      $("#hint").textContent = "Tap anywhere to continue";
      musicStarted = true;
      syncMusic();
      {
        const r = $("#env").getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.5, 85);
      }
    }
    $("#env").addEventListener(
      "click",
      (e) => {
        e.stopPropagation();
        openEnv();
      },
      { signal },
    );
    $("#env").addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEnv();
        }
      },
      { signal },
    );
    $("#stage").addEventListener(
      "click",
      (e) => {
        if (e.target.closest("a,button")) return;
        if (cur === 0 && !opened) {
          openEnv();
          return;
        }
        if (Date.now() - openedAt < 700) return;
        if (cur === pages.length - 1) replay();
        else go(cur + 1);
      },
      { signal },
    );
    $("#dots").replaceChildren();
    for (let i = 0; i < pages.length; i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Page ${i + 1}`);
      b.onclick = (e) => {
        e.stopPropagation();
        if (i > 0 && !opened) openEnv();
        go(i);
      };
      $("#dots").appendChild(b);
    }
    let touchX = null;
    window.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.touches[0].clientX;
      },
      { passive: true, signal },
    );
    window.addEventListener(
      "touchend",
      (e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 85) {
          if (!opened) openEnv();
          else if (dx < 0 && cur === pages.length - 1) replay();
          else go(cur + (dx < 0 ? 1 : -1));
        }
        touchX = null;
      },
      { passive: true, signal },
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "ArrowRight") {
          if (!opened) openEnv();
          else if (cur === pages.length - 1) replay();
          else go(cur + 1);
        }
        if (e.key === "ArrowLeft") go(cur - 1);
      },
      { signal },
    );
    // Pull just the original embedded portrait from the public repository. No code is executed from the fetched HTML.
    (async () => {
      try {
        const local = await fetch("/couple.jpg", { method: "HEAD", signal });
        if (
          local.ok &&
          local.headers.get("content-type")?.startsWith("image/")
        ) {
          if (!signal.aborted) $("#couplePhoto").src = "/couple.jpg";
          return;
        }
        const res = await fetch(
          "https://raw.githubusercontent.com/rohan142003/Wedding_Invitation/main/index.html",
          { signal },
        );
        if (!res.ok) throw Error("photo fetch");
        const txt = await res.text();
        const match = txt.match(
          /<div class="photoWrap">\s*<div class="arch">\s*<img src="(data:image\/jpeg;base64,[^"]+)"/,
        );
        if (match && !signal.aborted) $("#couplePhoto").src = match[1];
      } catch (e) {
        console.info(
          "Original photo unavailable offline; preview placeholder shown",
        );
      }
    })();
    // Continuous background petals and foreground celebration effects.
    const cvs = $("#fx"),
      fg = $("#fxFront"),
      c = cvs.getContext("2d"),
      f = fg.getContext("2d");
    let frame = 0,
      w,
      h,
      petals = [],
      sparks = [],
      last = 0;
    const palette = [
      ["#edc4c0", "#b87583"],
      ["#fff0dc", "#d0b494"],
      ["#e6c7a3", "#b78e66"],
      ["#dca2aa", "#a96575"],
    ];
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      for (const [a, b] of [
        [cvs, c],
        [fg, f],
      ]) {
        a.width = w * d;
        a.height = h * d;
        b.setTransform(d, 0, 0, d, 0, 0);
      }
      petals = Array.from({ length: 28 }, () => mk(true));
    }
    function mk(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -30,
        r: 5 + Math.random() * 7,
        vy: 30 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 22,
        a: Math.random() * 7,
        t: Math.random() * 7,
        col: palette[Math.floor(Math.random() * 4)],
        alpha: 0.22 + Math.random() * 0.3,
        spin: (Math.random() - 0.5) * 2,
      };
    }
    function leaf(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(0.25 + 0.75 * Math.abs(Math.cos(p.t)), 1);
      ctx.globalAlpha = p.alpha;
      const g = ctx.createLinearGradient(-p.r, -p.r, p.r, p.r);
      g.addColorStop(0, p.col[0]);
      g.addColorStop(1, p.col[1]);
      ctx.fillStyle = g;
      const r = p.r;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, -r * 0.65);
      ctx.bezierCurveTo(
        -r * 0.2,
        -r * 1.35,
        r * 0.9,
        -r * 1.1,
        r * 0.95,
        -r * 0.35,
      );
      ctx.bezierCurveTo(
        r * 1.05,
        r * 0.35,
        r * 0.2,
        r * 0.8,
        -r * 0.15,
        r * 1.2,
      );
      ctx.bezierCurveTo(
        -r * 0.35,
        r * 0.55,
        -r * 1.15,
        r * 0.1,
        -r * 0.8,
        -r * 0.65,
      );
      ctx.fill();
      ctx.restore();
    }
    function burst(x, y, n) {
      for (let i = 0; i < n; i++) {
        const p = mk(false),
          a = Math.random() * Math.PI * 2,
          v = 100 + Math.random() * 260;
        Object.assign(p, {
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 100,
          alpha: 0.85,
          life: 3 + Math.random() * 2,
          gravity: 150,
          delay: Math.random() * 0.25,
        });
        sparks.push(p);
      }
    }
    function shower() {
      for (let i = 0; i < 65; i++) {
        const p = mk(false);
        Object.assign(p, {
          alpha: 0.8,
          vy: 90 + Math.random() * 100,
          life: 10,
          gravity: 0,
          delay: Math.random() * 3,
        });
        sparks.push(p);
      }
    }
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      c.clearRect(0, 0, w, h);
      f.clearRect(0, 0, w, h);
      petals.forEach((p, i) => {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(p.t) * 15) * dt;
        p.t += dt * 2;
        p.a += p.spin * dt;
        if (p.y > h + 30) petals[i] = mk(false);
        leaf(c, p);
      });
      sparks = sparks.filter((p) => p.life > 0 && p.y < h + 50);
      for (const p of sparks) {
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        p.life -= dt;
        p.x += (p.vx + Math.sin(p.t) * 20) * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.t += dt * 3;
        p.a += p.spin * dt;
        leaf(f, p);
      }
      frame = requestAnimationFrame(loop);
    }
    window.addEventListener("resize", size, { signal });
    size();
    go(0);
    frame = requestAnimationFrame(loop);

    return () => {
      controller.abort();
      clearInterval(countdownTimer);
      cancelAnimationFrame(frame);
      audio.pause();
      $("#dots")?.replaceChildren();
    };
  }, [first, second]);
  return (
    <>
      <audio id="bgm" src="/music.mp3" loop preload="auto"></audio>
      <div className="bg"></div>
      <canvas id="fx" aria-hidden="true"></canvas>
      <canvas
        id="fxFront"
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 8,
        }}
      ></canvas>
      <button
        className="mute"
        id="snd"
        aria-label="Play music"
        title="Play or pause wedding music"
      >
        ♪<span></span>
      </button>
      <main className="stage relative isolate" id="stage">
        <section className="page active">
          <p className="eyebrow">You are invited</p>
          <div
            className="env"
            id="env"
            role="button"
            tabIndex="0"
            aria-label="Open wedding invitation"
          >
            <div className="back"></div>
            <div className="letter">
              <p className="eyebrow">We welcome you to our</p>
              <div className="script">Wedding</div>
            </div>
            <div className="front"></div>
            <div className="flap"></div>
            <div className="seal">{bride ? "S&V" : "V&S"}</div>
          </div>
          <p className="tip" id="tip">
            Tap the seal to open
          </p>
          <p id="welcomeSub" className="sub">
            And so, our forever begins
          </p>
        </section>
        <section className="page">
          <p className="eyebrow">With joyful hearts, we invite you</p>
          <div className="photoWrap">
            <div className="arch">
              <img
                id="couplePhoto"
                alt={`${first} and ${second}`}
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='640' viewBox='0 0 480 640'%3E%3Crect width='480' height='640' fill='%236a7071'/%3E%3Ccircle cx='190' cy='215' r='55' fill='%23c9b7a0'/%3E%3Ccircle cx='294' cy='238' r='49' fill='%23c9b7a0'/%3E%3Cpath d='M80 550V360q35-76 110-76t106 76V550Z' fill='%23f1f0ed'/%3E%3Cpath d='M240 550V364q35-70 80-68t80 68V550Z' fill='%23f4f1ea'/%3E%3Cpath d='M80 550h320v90H80z' fill='%23262b2c'/%3E%3Ctext x='240' y='602' fill='%23d4bfa5' font-family='Georgia' font-size='18' text-anchor='middle'%3EOriginal photo loads when online%3C/text%3E%3C/svg%3E"
              />
            </div>
          </div>
          <h2 className="names">
            {first} <em>&amp;</em> {second}
          </h2>
          <div className="divider"></div>
          <p className="sub" style={{ marginBottom: 7 }}>
            We are getting married
          </p>
          <p className="date">Monday, January 4, 2027</p>
          <p className="time">12:32 PM</p>
          <div className="count" id="count"></div>
          <a className="btn" id="cal" target="_blank" rel="noopener">
            Add to calendar
          </a>
        </section>
        <section className="page">
          <p className="eyebrow">The venue</p>
          <h1>Where our forever begins</h1>
          <div className="divider"></div>
          <h2 className="venueText">Shri Pramodatma Sabha Bhavana</h2>
          <p className="sub">Uttaradi Matha · Hubballi</p>
          <div className="venue-map">
            <iframe
              title="Wedding venue map"
              loading="lazy"
              src="https://maps.google.com/maps?q=Shri%20Pramodatma%20Sabha%20Bhavana%20Uttaradi%20Matha%20Hubballi&t=&z=16&ie=UTF8&iwloc=&output=embed"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <a
            className="btn"
            href="https://share.google/nx1ztsKptk2TpQNu4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions ↗
          </a>
        </section>
        <section className="page">
          <p className="eyebrow">With love</p>
          <h1>We welcome you</h1>
          <div className="divider"></div>
          <p className="script">Thank you</p>
          <h2>{family} Family</h2>
          <p className="sub">Your presence would mean the world to us.</p>
        </section>
      </main>
      <nav className="nav select-none">
        <div className="dots" id="dots"></div>
        <p className="hint" id="hint">
          Tap anywhere to open
        </p>
      </nav>
    </>
  );
}
