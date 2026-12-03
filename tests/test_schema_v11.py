import subprocess,json,sys
def q(sql):
    r=subprocess.run(['psql','-h','/tmp','-p','5499','-U','postgres','-tAq'],input=sql,capture_output=True,text=True)
    return (r.stdout.strip(), r.stderr.strip())
ok=0;bad=0
def chk(name,cond):
    global ok,bad
    if cond: ok+=1
    else: bad+=1; print('FAIL',name)
def j(x): return "'"+json.dumps(x).replace("'","''")+"'::jsonb"
K='kaaaaaaaaaaaaaaaaaaaaa1'
q(f"select ca_create_space('{K}')")
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна'})})")
q(f"select ca_put('{K}','c2','client',{j({'name':'Игорь'})})")
q(f"insert into ca_links values('cc1xxxxxxxxxxxxxxxx','{K}','c1')")
q(f"insert into ca_links values('cc2xxxxxxxxxxxxxxxx','{K}','c2')")
C='cc1xxxxxxxxxxxxxxxx';C2='cc2xxxxxxxxxxxxxxxx'
q(f"select ca_put('{K}','s1','session',{j({'cid':'c1','date':'2026-11-01T10:00:00Z','dur':60,'status':'confirmed'})})")
q(f"select ca_put('{K}','s2','session',{j({'cid':'c1','date':'2030-11-01T10:00:00Z','dur':60,'status':'confirmed'})})")
q(f"select ca_put('{K}','t1','task',{j({'cid':'c1','title':'T','sid':'s1'})})")
q(f"select ca_put('{K}','t2','task',{j({'cid':'c2','title':'T2'})})")
ava='data:image/jpeg;base64,AAAA'
# client profile
o,e=q(f"select ca_client_put('{C}','c1','client',{j({'name':'Аня','ava':ava,'contact':'@anya','tz':'Europe/Moscow'})})");chk('client put',not e)
d=json.loads(q(f"select data from ca_items where id='c1'")[0]);chk('client fields',d['ava']==ava and d['contact']=='@anya' and d['name']=='Аня')
o,e=q(f"select ca_client_put('{C}','c1','client',{j({'name':'Аня','ava':'javascript:x'})})");chk('bad ava rejected','not allowed' in e)
q(f"select ca_put('{K}','c1','client',{j({'name':'Анна К','archived':None,'every':7})})")
d=json.loads(q(f"select data from ca_items where id='c1'")[0]);chk('coach keeps ava',d.get('ava')==ava and d.get('contact')=='@anya' and d['name']=='Анна К' and d['every']==7)
o,e=q(f"select ca_put('{K}','c1','client',{j({'name':'X','ava':'data:image/png;base64,ZZ'})})")
d=json.loads(q(f"select data from ca_items where id='c1'")[0]);chk('coach cannot set ava',d.get('ava')==ava)
o,e=q(f"select ca_client_put('{C}','c1','client',{j({'name':'Аня','ava':''})})")
d=json.loads(q(f"select data from ca_items where id='c1'")[0]);chk('client clears ava',d.get('ava')=='' and d.get('contact')=='@anya')
# profile size
o,e=q(f"select ca_put('{K}','profile','profile',{j({'coachName':'К','ava':'data:image/jpeg;base64,'+'A'*40000})})");chk('profile 40k ok',not e)
o,e=q(f"select ca_put('{K}','x','note',{j({'text':'A'*30000})})");chk('note 30k rejected','too large' in e)
# fb
o,e=q(f"select ca_client_put('{C}','fb-s1','fb',{j({'sid':'s1','stars':5,'text':'Супер'})})");chk('fb ok',not e)
o,e=q(f"select ca_client_put('{C}','fb-s2','fb',{j({'sid':'s2','stars':5})})");chk('fb future rejected','not allowed' in e)
o,e=q(f"select ca_client_put('{C2}','fb-s1','fb',{j({'sid':'s1','stars':1})})");chk('fb other client rejected','not allowed' in e)
o,e=q(f"select ca_client_put('{C}','rv-c1','fb',{j({'stars':4,'text':'Спасибо'})})");chk('review ok',not e)
o,e=q(f"select ca_client_put('{C}','rv-c2','fb',{j({'stars':4})})");chk('review wrong id','not allowed' in e)
o,e=q(f"select ca_client_put('{C}','fb-s1','fb',{j({'sid':'s1','stars':9})})")
d=json.loads(q(f"select data from ca_items where id='fb-s1'")[0]);chk('stars clamp null',d['stars'] is None)
o,e=q(f"select ca_put('{K}','fb-s1','fb',{j({'cid':'c1','stars':1})})");chk('coach cannot write fb','not allowed' in e)
o,e=q(f"select ca_del('{K}','rv-c1')");chk('coach cannot del fb',o=='' )
chk('fb still there',q("select count(*) from ca_items where id='rv-c1'")[0]=='1')
# diary
o,e=q(f"select ca_client_put('{C}','dy-c1-2026-12-01','diary',{j({'day':'2026-12-01','mood':4,'text':'Хороший день','shared':False})})");chk('diary ok',not e)
o,e=q(f"select ca_client_put('{C}','dy-c1-2026-12-02','diary',{j({'day':'2026-12-02','mood':2,'text':'Устал','shared':True})})");chk('diary2 ok',not e)
o,e=q(f"select ca_client_put('{C}','dy-c2-2026-12-02','diary',{j({'day':'2026-12-02'})})");chk('diary wrong id','not allowed' in e)
rows=q(f"select string_agg(id,',' order by id) from ca_get('{K}') where kind='diary'")[0];chk('coach sees shared diary only',rows=='dy-c1-2026-12-02')
rows=q(f"select count(*) from ca_client_get('{C}') where kind in ('diary','fb')")[0];chk('client sees own diary+fb',rows=='4')
rows=q(f"select count(*) from ca_client_get('{C2}') where kind in ('diary','fb')")[0];chk('other client sees none',rows=='0')
o,e=q(f"select ca_put('{K}','dy-c1-2026-12-02','diary',{j({'cid':'c1','text':'x'})})");chk('coach cannot write diary','not allowed' in e)
# img
big='data:image/jpeg;base64,'+'B'*300000
o,e=q(f"select ca_client_put('{C}','im1','img',{j({'tid':'t1','w':100,'h':80,'th':'data:image/jpeg;base64,TT','data':big})})");chk('client img ok',not e)
o,e=q(f"select ca_client_put('{C}','im2','img',{j({'tid':'t2','data':big})})");chk('img other task rejected','not allowed' in e)
o,e=q(f"select ca_client_put('{C}','im1','img',{j({'tid':'t1','data':big})})");chk('img overwrite rejected','not allowed' in e)
o,e=q(f"select ca_put('{K}','im3','img',{j({'cid':'c1','tid':'t1','data':'data:image/png;base64,CC','th':'x','by':'client'})})");chk('coach img ok',not e)
d=json.loads(q(f"select data from ca_items where id='im3'")[0]);chk('coach img by coach',d['by']=='coach')
o,e=q(f"select ca_put('{K}','im4','img',{j({'cid':'c2','tid':'t1','data':'data:image/png;base64,CC'})})");chk('coach img wrong cid','not allowed' in e)
o,e=q(f"select ca_put('{K}','im1','img',{j({'cid':'c1','tid':'t1','data':'data:image/png;base64,DD'})})");chk('coach overwrite rejected','not allowed' in e)
o,e=q(f"select ca_client_put('{C}','im5','img',{j({'tid':'t1','data':'data:image/jpeg;base64,'+'B'*800000})})");chk('img too large','too large' in e)
r=q(f"select data ? 'data' from ca_get('{K}') where id='im1'")[0];chk('list without data (coach)',r=='f')
r=q(f"select data ? 'data' from ca_client_get('{C}') where id='im1'")[0];chk('list without data (client)',r=='f')
r=q(f"select length(ca_img('{K}','im1'))")[0];chk('ca_img',r==str(len(big)))
r=q(f"select length(ca_client_img('{C}','im1'))")[0];chk('ca_client_img',r==str(len(big)))
r=q(f"select coalesce(ca_client_img('{C2}','im1'),'none')")[0];chk('other client no img',r=='none')
q(f"select ca_del('{K}','im1')");chk('coach cannot del client img',q("select count(*) from ca_items where id='im1'")[0]=='1')
q(f"select ca_client_del('{C}','im3')");chk('client cannot del coach img',q("select count(*) from ca_items where id='im3'")[0]=='1')
q(f"select ca_client_del('{C}','im1')");chk('client del own img',q("select count(*) from ca_items where id='im1'")[0]=='0')
q(f"select ca_del('{K}','im3')");chk('coach del own img',q("select count(*) from ca_items where id='im3'")[0]=='0')
q(f"select ca_client_del('{C}','dy-c1-2026-12-01')");chk('client del diary',q("select count(*) from ca_items where id='dy-c1-2026-12-01'")[0]=='0')
q(f"select ca_client_del('{C}','fb-s1')");chk('client del fb',q("select count(*) from ca_items where id='fb-s1'")[0]=='0')
# old behaviour still
o,e=q(f"select ca_client_put('{C}','t1','task',{j({'comment':'ok','done':True,'doneAt':'2026-12-03T00:00:00Z'})})");chk('task put still',not e)
print('ok',ok,'bad',bad)
