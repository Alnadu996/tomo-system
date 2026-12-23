import json,pathlib,base64
def uri(p):
 return 'data:'+('video/mp4' if p.suffix=='.mp4' else 'image/jpeg')+';base64,'+base64.b64encode(p.read_bytes()).decode()
r=[s.split('|') for s in open('revised').read().splitlines()]
assert len(r)==30 and all(len(x)==6 for x in r)
s=open('updated').read().replace('nav:first-of-type > button','body > nav > button').replace('AVATAR',uri(pathlib.Path('old/Avatar.jpg'))).replace('DATA',json.dumps(r,ensure_ascii=False)).replace('MEDIA',json.dumps({p.stem:uri(pathlib.Path('finalcopy')/p.name if p.suffix=='.mp4' else p) for p in pathlib.Path('finalcopy').glob('*') if p.suffix in ['.jpg','.mp4']}))
for i,u in zip([5,8],["https://www.grocery10.com/EG/Badr/1047435655127752/%D8%A8%D9%87%D8%A7%D8%B1-%D9%88-%D8%AE%D8%B6%D8%A7%D8%B1","https://www.foodbevg.com/EG/Badr/106746608733833/%D8%B1%D8%AD%D9%8A%D9%85-%D9%84%D9%84%D8%AE%D8%B6%D8%B1%D9%88%D8%A7%D8%AA-%D9%88-%D8%A7%D9%84%D9%81%D8%A7%D9%83%D9%87%D9%87"]):s=s.replace('URL'+str(i),u)
for i in [0,6]:s=s.replace('LEAD'+str(i),json.load(open('sources.json'))[i][1])
open('/mnt/data/Tomo-Badr-V2.html','w').write(s)
