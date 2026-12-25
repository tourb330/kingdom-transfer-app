import json,glob,re,unicodedata,sys,collections
D=sys.argv[1]
def L(p): return json.load(open(glob.glob(f'{D}/{p}*.txt')[0]))['entities']
rows=L('toolu_01QL')+L('toolu_01Rq'); places=L('toolu_01Y7')+L('toolu_01YaZ')
def n(s):
    s=unicodedata.normalize('NFD',s); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]','',s.lower())
Z=json.load(open('data/zones.json')); m={n(z['en']):z['key'] for z in Z}
m.update(hnl='airport',kailuabeach='kailua',kualoaranch='kualoa',waikele='waikele')
T={'economy':'economy_one_way','premium':'premium_one_way','round_trip':'economy_round_trip'}
S=collections.defaultdict(set); skip=[]
for r in rows:
    if r['service_type'].startswith('private'): continue
    p=re.split(r'↔\ufe0f?',r['route_label'])
    a=[m.get(n(x)) for x in p]
    if len(a)!=2 or None in a: skip.append((r['route_label'].strip(),r['service_type'],r['price'])); continue
    S[tuple(sorted(a)),T.get(r['service_type'],r['service_type'])].add(int(r['price']))
OWN={(('airport','waikiki'),'economy_one_way'):35}   # confirmed by the owner
conf=[];f={}
for k,v in S.items():
    if k in OWN: f[k]=OWN[k]
    elif len(v)>1: conf.append((k,sorted(v)))
    else: f[k]=v.pop()
odd=[]
for k in list(f):
    if k[1].endswith('round_trip'):
        o=f.get((k[0],k[1].replace('round_trip','one_way')))
        if o and f[k]>2*o: odd.append((k,f.pop(k),o))
out=[]; pc=collections.Counter()
seen=set()
for p in places:
    if not p['is_active'] or n(p['name']) in seen: continue
    seen.add(n(p['name']))
    if p['zone_key'] not in {z['key'] for z in Z}: pc['nozone']+=1; continue
    c=[]
    for o,v in (p['origin_prices'] or {}).items():
        z=f.get((tuple(sorted((o,p['zone_key']))),'economy_one_way'))
        if v and z and int(v)!=z: c.append(o)
    for o in c: pc[o]+=1
    out.append([p['name'],p['zone_key'],c])
out.sort()
json.dump([[*k[0],k[1],v] for k,v in sorted(f.items())],open('data/fares.json','w'),indent=0)
json.dump(out,open('data/places.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(f),'fares',len(out),'places'); print(collections.Counter(k[1] for k in f))
print('CONFLICT'); [print(' ',*c) for c in sorted(conf)]
print('RT ODD',odd); print('SKIP',skip)
print(pc.most_common(8))
print([ (o[0],o[1]) for o in out if 'airport' in o[2]])
print([ (o[0],o[1]) for o in out if 'waikiki' in o[2]][:60])
