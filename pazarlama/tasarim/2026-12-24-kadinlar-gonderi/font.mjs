const L="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122",X="U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB";
const f=(a,s,d)=>["","-ext"].map(e=>`@font-face{font-family:${a};font-style:${s};font-weight:300 900;src:url(http://localhost:8765/fnt/${d.replace("latin","latin"+e)}) format("woff2");unicode-range:${e?X:L}}`).join("");
export const CSS=f("Newsreader","normal","newsreader-latin-wght-normal.woff2")+f("Newsreader","italic","newsreader-latin-wght-italic.woff2")+f("Figtree","normal","figtree-latin-wght-normal.woff2");
