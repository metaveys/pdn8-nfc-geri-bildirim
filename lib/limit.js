const crypto = require("crypto");

const pencereMs = 10 * 60 * 1000;
const adet = 8;
const denemeler = new Map();
const tekrarlar = new Map();

function limitSifirla() {
  denemeler.clear();
  tekrarlar.clear();
}

function limitKontrol(anahtar, simdi) {
  const liste = (denemeler.get(anahtar) || []).filter(function (zaman) {
    return simdi - zaman < pencereMs;
  });
  if (liste.length >= adet) {
    denemeler.set(anahtar, liste);
    return false;
  }
  liste.push(simdi);
  denemeler.set(anahtar, liste);
  return true;
}

function ozetle(parca) {
  return crypto.createHash("sha256").update(parca).digest("hex");
}

function tekrarEngelli(parca, simdi) {
  const onceki = tekrarlar.get(ozetle(parca)) || 0;
  return simdi - onceki < 60000;
}

function tekrarKaydet(parca, simdi) {
  tekrarlar.set(ozetle(parca), simdi);
}

module.exports = {
  limitKontrol: limitKontrol,
  tekrarEngelli: tekrarEngelli,
  tekrarKaydet: tekrarKaydet,
  limitSifirla: limitSifirla
};
