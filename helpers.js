const fs = require("node:fs");
const vm = require("node:vm");
const { instrument } = require("./instrument");
const { code, stmts } = instrument(fs.readFileSync(__dirname + "/script.js", "utf8"));
const SCRIPT = new vm.Script(code);

// ---- TEST DOUBLE 1: FAKE - localStorage in-memory
class FakeStorage {
  #d = new Map();
  getItem(k) { return this.#d.has(k) ? this.#d.get(k) : null; }
  setItem(k, v) { this.#d.set(k, String(v)); }
  removeItem(k) { this.#d.delete(k); }
}

// ---- Elemen DOM palsu (TEST DOUBLE 3: SPY - mencatat efek samping)
function makeEl(id) {
  const cls = new Set();
  return {
    id, value: "", textContent: "", innerHTML: "", style: {}, dataset: {},
    resetCount: 0, listeners: {},
    classList: {
      add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c),
      toggle: (c, force) => (force ? cls.add(c) : cls.delete(c)),
    },
    reset() { this.resetCount++; },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
  };
}

const all = {}; // nama test case -> statement yang tereksekusi

function createApp({ users = [], runs = [], session = null, confirmAnswer = true } = {}) {
  const store = new FakeStorage();
  if (users.length) store.setItem("runtrack_users", JSON.stringify(users));
  if (runs.length) store.setItem("runtrack_runs", JSON.stringify(runs));
  if (session) store.setItem("runtrack_session", JSON.stringify({ email: session }));

  const els = {};
  const el = id => (els[id] ??= makeEl(id));
  el("distanceFilter").value = "all";
  const tabs = ["login", "register", "forgot"].map(t => Object.assign(makeEl(t), { dataset: { auth: t } }));
  const hits = new Set();
  const app = { store, el, tabs, hits, timers: [], reloads: 0, confirmCalls: [], uuid: 0 };

  const ctx = vm.createContext({
    document: { getElementById: el, querySelectorAll: () => tabs },
    localStorage: store,
    // ---- TEST DOUBLE 2: STUB - jawaban confirm() dan UUID deterministik
    confirm: msg => { app.confirmCalls.push(msg); return confirmAnswer; },
    crypto: { randomUUID: () => `run-${++app.uuid}` },
    // ---- SPY: merekam setTimeout dan location.reload
    setTimeout: (fn, ms) => { app.timers.push({ fn, ms }); },
    location: { reload: () => { app.reloads++; } },
    __cov: i => hits.add(i),
  });
  SCRIPT.runInContext(ctx);
  app.loadHits = [...hits];
  app.ctx = ctx;
  return app;
}

const makeEvent = () => ({ preventDefault() {} });
const readJSON = (app, key) => JSON.parse(app.store.getItem(key) || "null");
const record = (id, app, { load = false } = {}) => (all[id] = load ? app.loadHits : [...app.hits]);
const dump = file => {
  fs.mkdirSync(require("node:path").dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ stmts, tests: all }));
};
module.exports = { createApp, makeEvent, readJSON, record, dump };
