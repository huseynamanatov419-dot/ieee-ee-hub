// Energy Electronics Hub — phone and computer notifications (Web Push), same flow as the AI & Mechatronics hub
// Classic script. Registers the service worker, asks each member once which device they are on,
// walks iPhone users through "Add to Home Screen" (iOS only allows notifications for installed web apps),
// and saves the device's subscription with the member's name so personal notices reach the right person.

const PUSH = {
  ok: "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
  android: /Android/.test(navigator.userAgent),
  standalone: window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
  reg: null,
};
const pushLs = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

async function pushInit() {
  if ("serviceWorker" in navigator) { try { PUSH.reg = await navigator.serviceWorker.register("/sw.js"); } catch (e) {} }
  fetch("/api/notify").catch(() => {});                 // sends any new hub notice that has not gone out yet
  setTimeout(pushMaybeAsk, 6000);
}
async function pushSubscribed() { try { return !!(await PUSH.reg?.pushManager.getSubscription()); } catch (e) { return false; } }
async function pushMaybeAsk() {
  const me = ME;
  if (!me || +pushLs("hub-push-later") > Date.now()) return;
  if (PUSH.ios && !PUSH.standalone) { if (!pushLs("hub-push-done")) pushCard("ask"); return; }   // iPhone in Safari: guide to the Home Screen first
  if (!PUSH.ok || !PUSH.reg) return;
  if (Notification.permission === "granted") { if (!(await pushSubscribed())) pushEnable(true); return; }
  if (Notification.permission === "denied" || pushLs("hub-push-done")) return;
  pushCard(PUSH.ios ? "enable" : "ask");
}
/* iPhone: the Home Screen app keeps its own storage and starts at the saved address, so before the member
   adds it we put their name in the address (?who=) and drop the manifest, which would otherwise force "/". */
function pushPrepIos() {
  const me = ME || ""; if (!me) return;
  try { const u = new URL(location.href); u.searchParams.set("who", me); history.replaceState(null, "", u.pathname + u.search); } catch (e) {}
  document.querySelector('link[rel="manifest"]')?.remove();
}
function pushCard(step) {
  let c = document.getElementById("push-card");
  if (!c) { c = document.createElement("div"); c.id = "push-card"; c.className = "push-card"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Hub notifications"); document.body.appendChild(c); }
  const guess = PUSH.ios ? "iphone" : PUSH.android ? "android" : "computer";
  const dev = (k, ic, t) => `<button class="pc-dev ${k === guess ? "sug" : ""}" data-pdev="${k}"><span>${ic}</span>${t}${k === guess ? "<small>looks like this one</small>" : ""}</button>`;
  const html = {
    ask: `<div class="pc-top"><span class="pc-bell">🔔</span><div><b>Never miss a hub update</b><p>Tasks assigned to you, the Monday summary and session news go straight to your phone, even when the hub is closed. Which device are you on?</p></div></div>
      <div class="pc-devs">${dev("iphone", "📱", "iPhone")}${dev("android", "🤖", "Android")}${dev("computer", "💻", "Computer")}</div>
      <button class="pc-later" data-plater>Not now</button>`,
    iphone: `<div class="pc-top"><span class="pc-bell">📲</span><div><b>Three taps and the hub lives on your iPhone</b><p>Apple sends notifications only to apps on the Home Screen, so first add the hub there. It takes 20 seconds and it opens like a real app.</p></div></div>
      <ol class="pc-steps">
        <li><span class="pc-n">1</span><div>Open this page in <b>Safari</b> and tap the <b>Share</b> button <span class="pc-ic">⬆︎</span> at the bottom of the screen.</div></li>
        <li><span class="pc-n">2</span><div>Scroll down and tap <b>Add to Home Screen</b> <span class="pc-ic">＋</span>.</div></li>
        <li><span class="pc-n">3</span><div>Tap <b>Add</b>. The blue IEEE icon (EE Hub) appears on your Home Screen.</div></li>
        <li><span class="pc-n">4</span><div>Open the hub <b>from that icon</b>. This card comes back with one button: <b>Turn on notifications</b>.</div></li>
      </ol>
      <div class="pc-row"><button class="btn sm" data-pdone>Done, I added it</button><button class="pc-later" data-plater>Remind me later</button></div>`,
    enable: `<div class="pc-top"><span class="pc-bell">🔔</span><div><b>${PUSH.ios ? "Nice, the hub is on your Home Screen!" : "One tap and you are in the loop"}</b><p>Turn on notifications and the team's updates reach you as soon as they happen. You can switch them off any time in your settings.</p></div></div>
      <div class="pc-row"><button class="btn sm" data-penable>Turn on notifications</button><button class="pc-later" data-plater>Not now</button></div>`,
    on: `<div class="pc-top"><span class="pc-bell">✅</span><div><b>Notifications are on</b><p>You will get hub news on this device. A test message is on its way if one is waiting for you.</p></div></div>`,
    blocked: `<div class="pc-top"><span class="pc-bell">🚫</span><div><b>Notifications are blocked</b><p>Your browser said no. Allow notifications for this site in the browser settings, then reload the hub.</p></div></div><button class="pc-later" data-plater>Close</button>`,
    nosupport: /Claude\/|Electron/.test(navigator.userAgent)
      ? `<div class="pc-top"><span class="pc-bell">🌐</span><div><b>Open the hub in your normal browser</b><p>This is a built-in app window, and app windows have no notification service. Open the hub in Chrome, Edge or Opera (or on your phone) and turn notifications on there.</p></div></div>
        <div class="pc-row"><button class="btn sm" data-pcopy>Copy hub link</button><button class="pc-later" data-plater>OK</button></div>`
      : `<div class="pc-top"><span class="pc-bell">ℹ️</span><div><b>This browser can't receive notifications</b><p>Try Chrome, Edge or Opera on a computer, or Chrome on an Android phone. You will still see new updates on the bell when you open the hub.</p></div></div><button class="pc-later" data-plater>OK</button>`,
  }[step];
  c.innerHTML = `<button class="pc-x" data-plater aria-label="Close">✕</button>${html}`; c.hidden = false;
  if (step === "on") setTimeout(() => { c.hidden = true; }, 5000);
}
async function pushEnable(silent) {
  if (!PUSH.ok || !PUSH.reg) return silent ? null : pushCard("nosupport");
  try {
    const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (perm !== "granted") { pushLs("hub-push-done", "1"); return silent ? null : pushCard("blocked"); }
    const { publicKey } = await (await fetch("/api/vapid")).json();
    const key = Uint8Array.from(atob(publicKey.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - publicKey.length % 4) % 4)), ch => ch.charCodeAt(0));
    const sub = (await PUSH.reg.pushManager.getSubscription()) || await PUSH.reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sub, name: ME || "" }) });
    pushLs("hub-push-done", "1"); if (!silent) pushCard("on");
    fetch("/api/notify").catch(() => {});
  } catch (e) { if (!silent) pushCard("nosupport"); }
}
document.addEventListener("click", e => {
  const d = e.target.closest("[data-pdev]");
  if (d) { const k = d.dataset.pdev; if (k === "iphone") { if (!PUSH.standalone) pushPrepIos(); pushCard(PUSH.standalone ? "enable" : "iphone"); } else pushCard(PUSH.ok ? "enable" : "nosupport"); return; }
  if (e.target.closest("[data-penable]")) return pushEnable(false);
  if (e.target.closest("[data-pdone]")) { pushLs("hub-push-later", Date.now() + 864e5 * 30); $("push-card").hidden = true; return; }
  if (e.target.closest("[data-plater]")) { pushLs("hub-push-later", Date.now() + 864e5 * 3); $("push-card").hidden = true; return; }
  if (e.target.closest("[data-pcopy]")) { navigator.clipboard?.writeText(location.origin + "/").then(() => { e.target.closest("[data-pcopy]").textContent = "Copied ✓"; }).catch(() => {}); return; }
  if (e.target.closest("[data-popen]")) { pushLs("hub-push-later", "0"); if (PUSH.ios && !PUSH.standalone) pushPrepIos(); pushCard(PUSH.ios && !PUSH.standalone ? "iphone" : "enable"); }
});
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", pushInit) : pushInit();
