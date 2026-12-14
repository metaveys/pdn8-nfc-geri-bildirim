const ayar = require("../config");

function ayarlariOku() {
  return {
    plaka: String(ayar.plaka || "").trim(),
    sabimAdresi: String(ayar.sabimAdresi || "https://sabim.gov.tr/tesekkur/"),
    sabimIletimi: false,
    canliKisiselVeriIslemi: ayar.canliKisiselVeriIslemi === true
  };
}

module.exports = { ayarlariOku };
