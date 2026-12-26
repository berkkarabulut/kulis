// Sahne zamanları (sn)
const Z={tey:0,sun:5.7,fay:11.5,hab:14.2,gaz:19.45,rew:22.55,mut:23.95,dok:26.6,mu2:28.7,fa2:30.35,kul:31.5,cht:36.0,per:44.0,kor:46.3,J:52.5};
Z.son=Z.J+8.45;
// Kulis ekranları: [zaman, kare]
const Q=[];(()=>{let t=Z.kul;Q.push([t,0],[33.95,1],[Z.cht,2]);t=Z.cht+.55;Q.push([t,3]);t+=.65;Q.push([t,5,'gel']);t+=.55;
 for(let k=0;k<27;k++){Q.push([t,6+k,'tus']);t+=k%7==3?.055:.036}t+=.12;Q.push([t,33,'gon']);t+=.45;Q.push([t,34]);t+=.6;Q.push([t,36,'gel']);t+=.6;
 for(let k=0;k<9;k++){Q.push([t,37+k,'tus']);t+=.05}t+=.1;Q.push([t,46,'gon']);t+=.25;Q.push([t,47]);t+=.35;Q.push([t,48]);t+=.6;Q.push([t,49]);t+=.4;Q.push([t,50]);t+=.75;Q.push([t,54,'gel']);window.CEV=t;Q.push([Z.per,55,'ist'])})();
const TAP=Z.per+1.45;
window.P={...Z,q:Q.filter(x=>x[2]),tap:TAP,cev:CEV};
