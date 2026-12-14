const ayar = {
  plaka: "34 DOU 545",
  sabimAdresi: "https://sabim.gov.tr/tesekkur/",
  sabimIletimi: false,
  canliKisiselVeriIslemi: false
};

if (typeof window !== "undefined") {
  window.EKIP_AYARLARI = ayar;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = ayar;
}
