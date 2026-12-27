import json,numpy as np
SO=[2.4,4.8,7.2,9.6,12.0];KZ=14.4;KAOS=16.2;KOP=16.85;SAC=18.35;TEL=18.6;GIT=19.25;DAI=19.55;YAZ=20.55;YSON=22.6;ALT=22.95;J=24.3;BIT=J+8.45
json.dump(dict(so=SO,kz=KZ,kaos=KAOS,kop=KOP,sac=SAC,tel=TEL,dai=DAI,yaz=YAZ,yson=YSON,alt=ALT,j=J,dur=BIT),open('z.json','w'))
