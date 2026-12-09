/* ============ YASAL METİNLER ============ */
const CONTACT_EMAIL="mberkarabulut@gmail.com";
const YASAL_SURUM="2026-12-09"; // build/yasal.mjs yazar, elle değiştirme
document.addEventListener("click",e=>{const a=e.target.closest("[data-legal]");if(a){e.preventDefault();e.stopPropagation();showLegal(a.dataset.legal)}},true);

