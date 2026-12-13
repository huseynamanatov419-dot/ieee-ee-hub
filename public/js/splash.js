// Energy Electronics Hub — entry screen
// Classic script. A 1.75-second loading screen: a ring of light charges around the logo, the circuit
// closes, the logo powers up and the hub opens. Shown once per browser session; skipped for deep links (#...).
(function splash() {
  const sp = document.getElementById("splash"); if (!sp) return;
  const rb = document.getElementById("sp-rb"), dot = document.getElementById("sp-dot"), hint = document.getElementById("sp-hint");
  document.documentElement.classList.add("sp-lock");
  try { const n = localStorage.getItem("ee-me"); if (n) document.getElementById("sp-hi").textContent = `Welcome back, ${n.split(" ")[0]}`; } catch (e) {}
  const C = 2 * Math.PI * 54, DUR = 1750, t0 = performance.now();
  rb.style.strokeDasharray = C; rb.style.strokeDashoffset = C;
  const finish = () => {
    sp.classList.add("on"); hint.textContent = "Ready";
    try { sessionStorage.setItem("hub-powered", "1"); } catch (e) {}
    setTimeout(() => sp.classList.add("out"), 450);
    setTimeout(() => { sp.remove(); document.documentElement.classList.remove("sp-lock"); }, 1100);
  };
  const tick = t => {
    const k = Math.min(1, (t - t0) / DUR), e = 1 - Math.pow(1 - k, 3), a = e * 2 * Math.PI - Math.PI / 2;
    rb.style.strokeDashoffset = C * (1 - e);
    dot.setAttribute("cx", (60 + 54 * Math.cos(a)).toFixed(2)); dot.setAttribute("cy", (60 + 54 * Math.sin(a)).toFixed(2));
    hint.textContent = `Powering up · ${Math.round(e * 100)}%`;
    k < 1 ? requestAnimationFrame(tick) : finish();
  };
  requestAnimationFrame(tick);
})();
