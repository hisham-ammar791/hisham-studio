import asyncio,json,re,random,urllib.parse as U,hashlib
class Drive:
    N=0  # أرقام الملفات والمراجعات ما بتتكررش أبدًا، زي Drive الحقيقي
    def __init__(s): s.F={};s.c=0;s.lat=lambda u,m:0;s.lag=0;s.log=[];s.hook=None;s.writes=[];s.page=1000
    @staticmethod
    def rev(): Drive.N+=1;return Drive.N
    def tm(s): s.c+=1;return '2026-12-29T%02d:%02d:%02d.000Z'%(10+s.c//3600,s.c//60%60,s.c%60)
    def pub(s,o): return {k:v for k,v in o.items() if k not in('data','born')}
    async def __call__(s,r,who=''):
        u=r.request.url;m=r.request.method;H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
        if m=='OPTIONS': return await r.fulfill(status=200,headers=H)
        async def J(o): return await r.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps(o))
        d=s.lat(u,m)
        if d: await asyncio.sleep(d)
        if s.hook:
            x=await s.hook(who,m,u)
        g=re.search(r'/files/([^?]+)',u);i=g.group(1) if g else None;loop=asyncio.get_event_loop()
        if '/upload/' in u:
            b=r.request.post_data;ps=b.split('\r\n\r\n');meta=json.loads(ps[1].split('\r\n--')[0]);data=ps[2].rsplit('\r\n--',1)[0]
            new=i is None
            if new: Drive.N+=1;i='f%d'%Drive.N;s.F[i]={'id':i,'trashed':False,'born':loop.time()}
            o=s.F[i];s.c+=1;o.update(name=meta['name'],modifiedTime=s.tm(),data=data,size=str(len(data.encode())),headRevisionId='r%d'%Drive.rev())
            if 'appProperties' in meta:o['appProperties']={**o.get('appProperties',{}),**meta['appProperties']}
            s.writes.append((who,'create' if new else 'patch',i,o['appProperties'].get('dev')));res=s.pub(o)
            if d: await asyncio.sleep(d*random.random())
            return await J(res)
        if i=='fold' : return await J({'id':'fold','trashed':False})
        if i and m=='PATCH':
            o=s.F[i];x=json.loads(r.request.post_data);ap=x.pop('appProperties',None);o.update(x);o['modifiedTime']=s.tm()
            if ap:
                o['appProperties'].update(ap)
                for k in [k for k,v in o['appProperties'].items() if v is None]: del o['appProperties'][k]
            s.log.append((who,i,{**x,**(ap or {})}));return await J(s.pub(o))
        if i and 'alt=media' in u: return await r.fulfill(status=200,headers=H,content_type='application/json',body=s.F[i]['data'])
        if i: return await J(s.pub(s.F[i]))
        q=U.unquote(u)
        if 'folder' in q: return await J({'files':[{'id':'fold'}]})
        ns=re.search(r"value='(\w+)'",q).group(1);L=[s.pub(f) for f in s.F.values() if not f['trashed'] and f['appProperties'].get('hs')==ns and loop.time()-f['born']>=s.lag]
        L=sorted(L,key=lambda f:f['modifiedTime'],reverse=True);g=re.search(r'pageToken=(\d+)',u);a=int(g.group(1)) if g else 0;n=min(s.page,int((re.search(r'pageSize=(\d+)',u) or [0,100])[1]))
        return await J({'files':L[a:a+n],**({'nextPageToken':str(a+n)} if len(L)>a+n else {})})
    def live(s,ns=None): return [f for f in s.F.values() if not f['trashed'] and f['appProperties'].get('hs')!='old']
    def gone(s,f): return f['trashed'] or f['appProperties'].get('hs')=='old'  # اتشال من قايمة الأعمال
