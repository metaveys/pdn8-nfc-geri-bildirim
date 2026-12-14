const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { Readable } = require("stream");
const { dogrula } = require("../lib/dogrula");
const { bildirimMetni, telegramGonder } = require("../lib/telegram");
const { limitKontrol, limitSifirla } = require("../lib/limit");
const gonder = require("../api/gonder");

const simdi = new Date("2026-12-14T02:00:00Z").getTime();

function ornek(kategori, mesaj) {
  return {
    adSoyad: "Sentetik Kişi",
    telefon: "0555 000 11 22",
    kategori: kategori,
    hizmetTarihi: "2026-12-14",
    hizmetSaati: "05:10",
    mesaj: mesaj,
    kvkkOnay: true,
    website: "",
    acilis: simdi - 5000,
    plaka: "99 XX 999"
  };
}

function sahteIstek(body, ip) {
  const ham = JSON.stringify(body);
  const req = Readable.from([Buffer.from(ham)]);
  req.method = "POST";
  req.headers = {
    "content-length": String(Buffer.byteLength(ham)),
    "x-forwarded-for": ip
  };
  req.socket = {};
  return req;
}

function sahteYanit() {
  const yanit = {
    statusCode: 0,
    headers: {},
    setHeader: function (anahtar, deger) { this.headers[anahtar] = deger; },
    end: function (govde) {
      this.govde = JSON.parse(govde);
      this.bitti();
    }
  };
  yanit.hazir = new Promise(function (resolve) { yanit.bitti = resolve; });
  return yanit;
}

function calistir(body, ip) {
  const res = sahteYanit();
  return Promise.resolve(gonder(sahteIstek(body, ip), res)).then(function () {
    return res.hazir.then(function () {
      return { status: res.statusCode, govde: res.govde };
    });
  });
}

function canliGovde(kategori, mesaj) {
  const govde = ornek(kategori, mesaj);
  delete govde.plaka;
  govde.acilis = Date.now() - 5000;
  govde.hizmetTarihi = new Date().toISOString().slice(0, 10);
  return govde;
}

async function ana() {
  ["tesekkur", "oneri", "sikayet"].forEach(function (kategori) {
    const sonuc = dogrula(ornek(kategori, "Sentetik " + kategori + " metni."), simdi);
    assert.strictEqual(sonuc.ok, true);
    assert.strictEqual(sonuc.veri.plaka, undefined);
  });
  assert.strictEqual(dogrula(Object.assign(ornek("tesekkur", "kısa"), { website: "http://spam" }), simdi).ok, false);
  assert.strictEqual(dogrula(Object.assign(ornek("tesekkur", "kısa"), { acilis: simdi }), simdi).ok, false);
  assert.strictEqual(dogrula(Object.assign(ornek("tesekkur", "kısa"), { kvkkOnay: false }), simdi).ok, false);
  assert.strictEqual(dogrula(Object.assign(ornek("diger", "kısa")), simdi).ok, false);

  const temiz = dogrula(ornek("tesekkur", "Sentetik teşekkür metni."), simdi).veri;
  const metinler = {
    tesekkur: bildirimMetni(Object.assign({}, temiz, { plaka: "34 DOU 545" })),
    oneri: bildirimMetni(Object.assign({}, temiz, { plaka: "34 DOU 545", kategori: "oneri", mesaj: "Sentetik öneri metni." })),
    sikayet: bildirimMetni(Object.assign({}, temiz, { plaka: "34 DOU 545", kategori: "sikayet", mesaj: "Sentetik şikâyet metni." }))
  };
  assert.ok(metinler.tesekkur.startsWith("🙏 Teşekkür"));
  assert.ok(metinler.oneri.startsWith("💡 Öneri"));
  assert.ok(metinler.sikayet.startsWith("⚠️ Şikâyet"));
  assert.ok(metinler.tesekkur.includes("Ad soyad: Sentetik Kişi"));
  assert.ok(metinler.tesekkur.includes("Telefon: 05550001122"));
  assert.ok(metinler.tesekkur.includes("Plaka: 34 DOU 545"));
  assert.ok(metinler.tesekkur.includes("Sentetik teşekkür metni."));
  assert.ok(!metinler.tesekkur.includes("99 XX 999"));

  let cagrilan = null;
  const gitti = await telegramGonder({
    token: "sentetik-token",
    chatId: "4242",
    metin: metinler.tesekkur,
    fetchImpl: function (url, opts) {
      cagrilan = { url: url, body: JSON.parse(opts.body) };
      return Promise.resolve({ ok: true, json: function () { return Promise.resolve({ ok: true }); } });
    }
  });
  assert.strictEqual(gitti, true);
  assert.ok(cagrilan.url.startsWith("https://api.telegram.org/bot"));
  assert.ok(cagrilan.url.endsWith("/sendMessage"));
  assert.strictEqual(cagrilan.body.chat_id, "4242");
  assert.ok(cagrilan.body.text.includes("Sentetik teşekkür metni."));
  const olmadi = await telegramGonder({
    token: "sentetik-token",
    chatId: "4242",
    metin: metinler.sikayet,
    fetchImpl: function () {
      return Promise.resolve({ ok: false, json: function () { return Promise.resolve({ ok: false }); } });
    }
  });
  assert.strictEqual(olmadi, false);
  await assert.rejects(function () {
    return telegramGonder({
      token: "sentetik-token",
      chatId: "4242",
      metin: metinler.oneri,
      fetchImpl: function () { return Promise.reject(new Error("ag")); }
    });
  }, /ag/);

  const kaynak = fs.readFileSync(path.join(__dirname, "..", "api", "gonder.js"), "utf8");
  assert.ok(!kaynak.includes("sabim.gov.tr"));
  assert.ok(!fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8").includes("TELEGRAM_BOT_TOKEN"));
  assert.ok(!fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8").includes("TELEGRAM"));
  assert.ok(!fs.existsSync(path.join(__dirname, "..", "admin.html")));
  assert.ok(!fs.existsSync(path.join(__dirname, "..", "lib", "depo.js")));

  limitSifirla();
  for (let deneme = 0; deneme < 8; deneme += 1) {
    assert.strictEqual(limitKontrol("sinama", simdi + deneme), true);
  }
  assert.strictEqual(limitKontrol("sinama", simdi + 8), false);

  const loglar = [];
  const eskiLog = console.log;
  const eskiHata = console.error;
  console.log = function () { loglar.push(Array.prototype.join.call(arguments, " ")); };
  console.error = function () { loglar.push(Array.prototype.join.call(arguments, " ")); };
  try {
    limitSifirla();
    process.env.TELEGRAM_BOT_TOKEN = "sentetik-token";
    process.env.TELEGRAM_CHAT_ID = "4242";
    const giden = [];
    global.fetch = function (url, opts) {
      giden.push({ url: String(url), body: JSON.parse(opts.body) });
      return Promise.resolve({ ok: true, json: function () { return Promise.resolve({ ok: true }); } });
    };
    const basarili = await calistir(canliGovde("tesekkur", "Sentetik teşekkür metni."), "203.0.113.20");
    assert.strictEqual(basarili.status, 200);
    assert.strictEqual(basarili.govde.ok, true);
    assert.strictEqual(giden.length, 1);
    assert.ok(giden[0].body.text.includes("🙏 Teşekkür"));
    assert.ok(giden[0].body.text.includes("Sentetik teşekkür metni."));
    assert.ok(giden[0].body.text.includes("34 DOU 545"));
    assert.ok(!giden[0].body.text.includes("99 XX 999"));
    assert.strictEqual(giden[0].body.chat_id, "4242");

    global.fetch = function () {
      return Promise.resolve({ ok: false, json: function () { return Promise.resolve({ ok: false }); } });
    };
    const basarisiz = await calistir(canliGovde("sikayet", "Sentetik şikâyet metni başarısız."), "203.0.113.21");
    assert.strictEqual(basarisiz.status, 502);
    assert.strictEqual(basarisiz.govde.ok, false);

    delete process.env.TELEGRAM_BOT_TOKEN;
    const eksik = await calistir(canliGovde("oneri", "Sentetik öneri token yok."), "203.0.113.22");
    assert.strictEqual(eksik.status, 503);
    assert.strictEqual(eksik.govde.ok, false);

    const birlesik = loglar.join("\n");
    assert.ok(!birlesik.includes("Sentetik"));
    assert.ok(!birlesik.includes("sentetik-token"));
  } finally {
    console.log = eskiLog;
    console.error = eskiHata;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  }
  console.log("akisi tamam");
}

ana().catch(function (err) {
  console.error(err);
  process.exit(1);
});
