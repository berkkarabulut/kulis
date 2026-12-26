import re,os,json,sys,subprocess,urllib.parse
from concurrent.futures import ThreadPoolExecutor
B='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/SFZ/'
INS='ViolinEnsPizz ViolaEnsPizz CelloEnsPizz ContrabassPizz ViolinEnsSpic ViolaEnsSpic CelloEnsSpic ContrabassSpic BassoonStac FHornStac TromboneStac TubaStac TrumpetStac OboeStac ClarinetStac FluteStac PiccoloStac Timpani GM-StylePerc Harp Glockenspiel Xylophone ViolinEnsSusVib ViolaEnsSusVib CelloEnsSusVib FHornSus TromboneSus TrumpetSus TubaSus'.split()
out={};need=set()
for n in INS:
    t=open(n+'.sfz',encoding='latin1').read().replace('\r','')
    dp=re.search(r'default_path=(.*)',t);dp=dp.group(1).strip().replace('\\','/') if dp else ''
    parts=re.split(r'<(\w+)>',t);grp={};glob={};R=[]
    for i in range(1,len(parts),2):
        tag,body=parts[i],re.sub(r'//.*','',parts[i+1])
        kv={}
        for m in re.finditer(r'(\w+)=(.*?)(?=\s+\w+=|\n|$)',body): kv[m.group(1)]=m.group(2).strip()
        if tag=='global':glob=kv
        elif tag=='group':grp=kv
        elif tag=='region':
            r={**glob,**grp,**kv}
            if 'sample' not in r: continue
            p=dp+r['sample'].replace('\\','/')
            r['path']=p;need.add(p);R.append({k:r[k] for k in r if k in('path','lokey','hikey','key','pitch_keycenter','lovel','hivel','volume','lorand','hirand','seq_position','offset','tune','trigger')})
    out[n]=R
json.dump(out,open('ins.json','w'))
print({k:len(v) for k,v in out.items()},len(need))
def dl(p):
    d='s/'+p
    if os.path.exists(d) and os.path.getsize(d)>1000: return 0
    os.makedirs(os.path.dirname(d),exist_ok=True)
    r=subprocess.run(['curl','-s','-f','--retry','3','-m','120','-o',d,B+urllib.parse.quote(p)])
    return 0 if r.returncode==0 else p
with ThreadPoolExecutor(6) as ex: bad=[x for x in ex.map(dl,sorted(need)) if x]
print('eksik',len(bad),bad[:20])
