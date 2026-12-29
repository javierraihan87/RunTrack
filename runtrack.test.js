const { describe, it, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp, makeEvent, readJSON, record, dump } = require("./helpers");

// ---- Data uji
const BUDI = { name: "Budi", email: "budi@mail.com", password: "rahasia123" };
const run = (over = {}) => ({
  id: "run-9", email: BUDI.email, date: "2026-11-01", distance: 5, duration: 30,
  note: "easy", companions: [], createdAt: "2026-11-01T00:00:00.000Z", ...over,
});
const fill = (a, values) => {
  const form = {
    runId: "", runDate: "2026-11-01", runDistance: "5", runDuration: "30",
    runNote: "", runCompanions: "", ...values,
  };
  for (const [id, v] of Object.entries(form)) a.el(id).value = v;
};
const shownIds = html => [...html.matchAll(/openModal\('([^']+)'\)/g)].map(m => m[1]);
// assert.equal/deepEqual lintas konteks vm: samakan prototipe lewat JSON
const plain = v => JSON.parse(JSON.stringify(v));

after(() => dump(__dirname + "/coverage/coverage.json"));

describe("F1 Register", () => {
  it("TC-REG-01: password kurang dari 8 karakter ditolak", () => {
    const a = createApp();
    a.el("regName").value = "Ani"; a.el("regEmail").value = "ani@mail.com"; a.el("regPassword").value = "1234567";
    a.el("registerForm").onsubmit(makeEvent());
    assert.equal(a.el("registerMsg").textContent, "Password minimal 8 karakter.");
    assert.equal(a.store.getItem("runtrack_users"), null);
    record("TC-REG-01", a);
  });
  it("TC-REG-02: email sudah terdaftar ditolak", () => {
    const a = createApp({ users: [BUDI] });
    a.el("regName").value = "Budi2"; a.el("regEmail").value = " BUDI@mail.com "; a.el("regPassword").value = "password123";
    a.el("registerForm").onsubmit(makeEvent());
    assert.equal(a.el("registerMsg").textContent, "Email sudah terdaftar.");
    assert.equal(readJSON(a, "runtrack_users").length, 1);
    record("TC-REG-02", a);
  });
  it("TC-REG-03: akun baru disimpan lalu pindah ke tab login", () => {
    const a = createApp();
    a.el("regName").value = "Ani"; a.el("regEmail").value = " Ani@Mail.com "; a.el("regPassword").value = "12345678";
    a.el("registerForm").onsubmit(makeEvent());
    assert.equal(readJSON(a, "runtrack_users")[0].email, "ani@mail.com");
    assert.equal(a.el("registerMsg").textContent, "Akun berhasil dibuat. Silakan login.");
    assert.equal(a.el("registerForm").resetCount, 1);
    assert.equal(a.timers[0].ms, 700);
    a.timers[0].fn();
    assert.equal(a.el("loginForm").classList.contains("hidden"), false);
    record("TC-REG-03", a);
  });
});

describe("F2 Login, Logout, dan Muat Aplikasi", () => {
  it("TC-LOG-01: password salah ditolak", () => {
    const a = createApp({ users: [BUDI] });
    a.el("loginEmail").value = "budi@mail.com"; a.el("loginPassword").value = "salah123";
    a.el("loginForm").onsubmit(makeEvent());
    assert.equal(a.el("loginMsg").textContent, "Email atau password salah.");
    assert.equal(a.store.getItem("runtrack_session"), null);
    record("TC-LOG-01", a);
  });
  it("TC-LOG-02: login benar membuka dashboard", () => {
    const a = createApp({ users: [BUDI] });
    a.el("loginEmail").value = "budi@mail.com"; a.el("loginPassword").value = "rahasia123";
    a.el("loginForm").onsubmit(makeEvent());
    assert.deepEqual(readJSON(a, "runtrack_session"), { email: "budi@mail.com" });
    assert.equal(a.el("appView").classList.contains("hidden"), false);
    assert.equal(a.el("runnerName").textContent, "Budi");
    record("TC-LOG-02", a);
  });
  it("TC-LOG-03: logout menghapus sesi", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    a.el("logoutBtn").onclick();
    assert.equal(a.store.getItem("runtrack_session"), null);
    assert.equal(a.reloads, 1);
    record("TC-LOG-03", a);
  });
  it("TC-LOG-04: tanpa sesi menampilkan halaman auth", () => {
    const a = createApp();
    a.ctx.loadApp();
    assert.equal(a.el("appView").classList.contains("hidden"), true);
    record("TC-LOG-04", a);
  });
});

describe("F3 Forgot Password", () => {
  it("TC-FGT-01: email tidak terdaftar", () => {
    const a = createApp({ users: [BUDI] });
    a.el("forgotEmail").value = "x@mail.com";
    a.el("forgotForm").onsubmit(makeEvent());
    assert.equal(a.el("forgotMsg").textContent, "Email tidak ditemukan.");
    assert.equal(a.el("forgotMsg").style.color, "#dc2626");
    record("TC-FGT-01", a);
  });
  it("TC-FGT-02: email terdaftar", () => {
    const a = createApp({ users: [BUDI] });
    a.el("forgotEmail").value = "Budi@mail.com";
    a.el("forgotForm").onsubmit(makeEvent());
    assert.match(a.el("forgotMsg").textContent, /Link reset password/);
    assert.equal(a.el("forgotMsg").style.color, "#15803d");
    record("TC-FGT-02", a);
  });
});

describe("F4 Dashboard Statistik", () => {
  it("TC-DSB-01: statistik dari aktivitas milik sendiri", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run(), run({ id: "r2", distance: 3, duration: 21 }), run({ id: "x", email: "lain@mail.com" })] });
    a.ctx.render();
    assert.equal(a.el("totalRuns").textContent, 2);
    assert.equal(a.el("totalDistance").textContent, "8.00 km");
    assert.equal(a.el("totalDuration").textContent, "51 mnt");
    assert.equal(a.el("avgPace").textContent, "6:23 /km");
    record("TC-DSB-01", a);
  });
  it("TC-DSB-02: tanpa aktivitas", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    a.ctx.render();
    assert.equal(a.el("totalRuns").textContent, 0);
    assert.equal(a.el("avgPace").textContent, "- /km");
    assert.match(a.el("runList").innerHTML, /Belum ada aktivitas/);
    record("TC-DSB-02", a);
  });
  it("TC-DSB-03: render tanpa login tidak melakukan apa pun", () => {
    const a = createApp();
    a.ctx.render();
    assert.equal(a.el("runList").innerHTML, "");
    record("TC-DSB-03", a);
  });
  it("TC-DSB-04: pembulatan 60 detik menjadi 1 menit", () => {
    const a = createApp();
    assert.equal(a.ctx.paceText(5.9999), "6:00");
    assert.equal(a.ctx.pace(0, 10), null);
    record("TC-DSB-04", a);
  });
});

describe("F6 Running History (Riwayat)", () => {
  it("TC-HIS-01: urut tanggal terbaru", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["c", "b", "a"]);
    record("TC-HIS-01", a);
  });
  it("TC-HIS-02: catatan berisi HTML di-escape", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ note: "<img onerror=x>" })] });
    a.ctx.render();
    assert.match(a.el("runList").innerHTML, /&lt;img onerror=x&gt;/);
    assert.doesNotMatch(a.el("runList").innerHTML, /<img/);
    record("TC-HIS-02", a);
  });
  it("TC-HIS-03: data lama: companions berupa string / tanpa catatan", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ note: "", companions: "Dodi" })] });
    a.ctx.render();
    assert.match(a.el("runList").innerHTML, />Dodi<\//);
    assert.match(a.el("runList").innerHTML, />-<\//);
    record("TC-HIS-03", a);
  });
});

describe("F8 Search dan Filter", () => {
  it("TC-SRC-01: cari berdasarkan nama teman", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.el("searchInput").value = "sari"; a.el("dateFilter").value = ""; a.el("distanceFilter").value = "all";
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["b"]);
    record("TC-SRC-01", a);
  });
  it("TC-SRC-02: filter tanggal", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.el("searchInput").value = ""; a.el("dateFilter").value = "2026-11-01"; a.el("distanceFilter").value = "all";
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["a"]);
    record("TC-SRC-02", a);
  });
  it("TC-SRC-03: filter di bawah 5 km", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.el("searchInput").value = ""; a.el("dateFilter").value = ""; a.el("distanceFilter").value = "short";
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["a"]);
    record("TC-SRC-03", a);
  });
  it("TC-SRC-04: filter 5-10 km", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.el("searchInput").value = ""; a.el("dateFilter").value = ""; a.el("distanceFilter").value = "medium";
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["b"]);
    record("TC-SRC-04", a);
  });
  it("TC-SRC-05: filter di atas 10 km tidak menghapus data", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ id: "a", distance: 3, duration: 21, date: "2026-11-01", note: "pagi" }), run({ id: "b", distance: 5, duration: 30, date: "2026-11-02", companions: ["Sari"] }), run({ id: "c", distance: 12, duration: 72, date: "2026-11-03", note: "long run" })] });
    a.el("searchInput").value = ""; a.el("dateFilter").value = ""; a.el("distanceFilter").value = "long";
    a.ctx.render();
    assert.deepEqual(plain(shownIds(a.el("runList").innerHTML)), ["c"]);
    assert.equal(readJSON(a, "runtrack_runs").length, 3);
    record("TC-SRC-05", a);
  });
});

describe("F5 Record Run (Catat / Simpan Aktivitas)", () => {
  it("TC-01: jarak 0 ditolak", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    fill(a, { runDistance: "0" });
    a.el("runForm").onsubmit(makeEvent());
    assert.equal(a.el("runMsg").textContent, "Jarak dan durasi harus lebih dari 0.");
    assert.equal(a.store.getItem("runtrack_runs"), null);
    record("TC-01", a);
  });
  it("TC-02: input valid tetapi belum login ditolak", () => {
    const a = createApp();
    fill(a, {});
    a.el("runForm").onsubmit(makeEvent());
    assert.equal(a.el("runMsg").textContent, "Silakan login kembali.");
    assert.equal(a.store.getItem("runtrack_runs"), null);
    record("TC-02", a);
  });
  it("TC-03: aktivitas baru dan teman lari", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    fill(a, { runNote: "  Pagi hari ", runCompanions: "Budi,  Ani , ,budi," });
    a.el("runForm").onsubmit(makeEvent());
    const [r] = readJSON(a, "runtrack_runs");
    assert.equal(r.id, "run-1");
    assert.equal(r.note, "Pagi hari");
    assert.deepEqual(r.companions, ["budi", "Ani"]);
    assert.equal(a.el("runModal").classList.contains("hidden"), true);
    record("TC-03", a);
  });
  it("TC-04: edit aktivitas milik sendiri", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run()] });
    fill(a, { runId: "run-9", runDistance: "8", runDuration: "44", runCompanions: "Citra" });
    a.el("runForm").onsubmit(makeEvent());
    const [r] = readJSON(a, "runtrack_runs");
    assert.equal(r.distance, 8);
    assert.equal(r.duration, 44);
    assert.equal(r.createdAt, "2026-11-01T00:00:00.000Z");
    record("TC-04", a);
  });
  it("TC-05: edit aktivitas milik user lain ditolak", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ email: "lain@mail.com" })] });
    fill(a, { runId: "run-9", runDistance: "99" });
    a.el("runForm").onsubmit(makeEvent());
    assert.equal(a.el("runMsg").textContent, "Aktivitas tidak ditemukan.");
    assert.equal(readJSON(a, "runtrack_runs")[0].distance, 5);
    record("TC-05", a);
  });
  it("TC-06: pratinjau pace dan tutup modal", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    a.el("runDistance").value = "5"; a.el("runDuration").value = "32";
    a.el("runDistance").oninput();
    a.el("closeModal").onclick();
    assert.equal(a.el("pacePreview").textContent, "6:24");
    assert.equal(a.el("runModal").classList.contains("hidden"), true);
    record("TC-06", a);
  });
});

describe("F7 Edit dan Delete Run", () => {
  it("TC-MOD-01: buka modal catat baru", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email });
    a.el("openRunBtn").onclick();
    assert.equal(a.el("modalTitle").textContent, "Catat Lari");
    assert.equal(a.el("runId").value, "");
    assert.match(a.el("runDate").value, /^\d{4}-\d\d-\d\d$/);
    record("TC-MOD-01", a);
  });
  it("TC-MOD-02: buka modal edit milik sendiri", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ companions: ["Citra", "Dodi"] })] });
    a.ctx.openModal("run-9");
    assert.equal(a.el("modalTitle").textContent, "Edit Aktivitas");
    assert.equal(a.el("runCompanions").value, "Citra, Dodi");
    assert.equal(a.el("pacePreview").textContent, "6:00");
    record("TC-MOD-02", a);
  });
  it("TC-MOD-03: edit aktivitas user lain tidak diisi", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run({ email: "lain@mail.com" })] });
    a.ctx.openModal("run-9");
    assert.equal(a.el("runId").value, "");
    record("TC-MOD-03", a);
  });
  it("TC-DEL-01: batal hapus", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run()], confirmAnswer: false });
    a.ctx.deleteRun("run-9");
    assert.equal(readJSON(a, "runtrack_runs").length, 1);
    assert.equal(a.confirmCalls.length, 1);
    record("TC-DEL-01", a);
  });
  it("TC-DEL-02: hapus tanpa sesi", () => {
    const a = createApp({ runs: [run()] });
    a.ctx.deleteRun("run-9");
    assert.equal(readJSON(a, "runtrack_runs").length, 1);
    record("TC-DEL-02", a);
  });
  it("TC-DEL-03: hapus aktivitas sendiri", () => {
    const a = createApp({ users: [BUDI], session: BUDI.email, runs: [run(), run({ id: "x", email: "lain@mail.com" })] });
    a.ctx.deleteRun("run-9");
    assert.deepEqual(plain(readJSON(a, "runtrack_runs").map(r => r.id)), ["x"]);
    record("TC-DEL-03", a);
  });
});

describe("F9 Navigasi Tab, Inisialisasi, dan Fungsi Pendukung", () => {
  it("TC-NAV-01: klik tab Register", () => {
    const a = createApp();
    a.tabs[1].onclick();
    assert.equal(a.el("registerForm").classList.contains("hidden"), false);
    assert.equal(a.el("loginForm").classList.contains("hidden"), true);
    record("TC-NAV-01", a);
  });
  it("TC-INIT-01: inisialisasi saat script dimuat", () => {
    const a = createApp();
    assert.equal(typeof a.el("runForm").onsubmit, "function");
    assert.equal(a.el("searchInput").listeners.input.length, 1);
    assert.equal(a.el("appView").classList.contains("hidden"), true);
    record("TC-INIT-01", a, { load: true });
  });
});
