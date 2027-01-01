import json
s=open('/home/claude/kulis/src/js/04-avatarlar.js').read();import re
s=re.sub(r'^AVATARS\.push.*$','',s,flags=re.M)+open('/home/claude/kulis/src/js/04c-avatar-yap.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
r('${POZ[s.poz][1]({','${(s.pozF||POZ[s.poz][1])({')
r('${ciz_agiz(s,t)}','${ciz_agiz(s,t)}${s.yuzEk?s.yuzEk(t):""}')
r('${sap[1](sc)}</g>','${sap[1](sc)}${s.ustEk?s.ustEk(t):""}</g>')
r('return{TABAN,','return{ic:{acik,koyu,kar,ayna,avP,avS,avC,uzuv,kol,el3,kolel3,cift,cizgi,EL},TABAN,')
open('avatar.js','w').write(s)
E=json.load(open('/tmp/el3b/EL.json'))
open('eller2.js','w').write("/* selfie pozlarının elleri, build/el-cizim'den */\nconst SEL="+json.dumps({k:{a:E[k].get(a,'') for a in('d','go','pa','ic','ti','ki','w')} for k in('tut','cay','parmak','kitap','kavra','yazan')},separators=(',',':'))+";\n")
