/* Admin bildirimine dokununca (?yonetim=<sekme>) yönetici paneli o sekmede açılır. Yetkisi olmayan için hiçbir şey yapmaz. */
{let sek=null;try{const q=new URLSearchParams(location.search);sek=q.get("yonetim");if(sek){q.delete("yonetim");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}}catch(e){}
  if(sek&&/^[a-z_]{2,20}$/.test(sek)){const t=setInterval(()=>{if(!state.me||!(R.admin||R.isMod)||typeof openAdminRemote!=="function")return;clearInterval(t);try{ADM.tab=sek;openAdminRemote()}catch(e){}},500);setTimeout(()=>clearInterval(t),25000)}}
