import os, sqlite3, json, uuid, io, datetime, urllib.request, urllib.parse
from flask import Flask, request, jsonify, send_file, send_from_directory
import qrcode
app=Flask(__name__,static_folder='static')
DB=os.environ.get('LEDGER_DB','/tmp/ledger.db' if os.environ.get('VERCEL') else 'ledger.db')
def db():
 c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
with db() as c:
 c.executescript('CREATE TABLE IF NOT EXISTS batches(id TEXT PRIMARY KEY,product TEXT,farm TEXT,location TEXT,harvest TEXT,price REAL,created TEXT); CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,batch TEXT,stage TEXT,note TEXT,created TEXT); CREATE TABLE IF NOT EXISTS market_cache(query TEXT PRIMARY KEY,payload TEXT);')
@app.get('/')
def home(): return send_from_directory('static','index.html')
@app.get('/api/health')
def health(): return jsonify(status='ok',time=now(),storage='temporary' if os.environ.get('VERCEL') else 'local')
@app.get('/api/batches')
def batches():
 with db() as c: return jsonify([dict(r) for r in c.execute('SELECT * FROM batches ORDER BY created DESC')])
@app.post('/api/batches')
def create():
 d=request.get_json(silent=True) or {}; fields=['product','farm','location','harvest']
 if any(not isinstance(d.get(k),str) or not d[k].strip() or len(d[k])>200 for k in fields): return jsonify(error='Invalid fields'),400
 try:
  date=datetime.date.fromisoformat(d['harvest']); price=float(d['price'])
  if not 0<price<1e9 or date>datetime.date.today(): raise ValueError()
 except (ValueError,KeyError,TypeError): return jsonify(error='Invalid date or price'),400
 ident='FTF-'+uuid.uuid4().hex[:12].upper(); stamp=now()
 with db() as c:
  c.execute('INSERT INTO batches VALUES(?,?,?,?,?,?,?)',(ident,*(d[k].strip() for k in fields),price,stamp))
  c.execute('INSERT INTO events(batch,stage,note,created) VALUES(?,?,?,?)',(ident,'Created','Self-reported',stamp))
 return jsonify(id=ident),201
@app.get('/api/batches/<ident>')
def detail(ident):
 with db() as c:
  b=c.execute('SELECT * FROM batches WHERE id=?',(ident,)).fetchone()
  if not b: return jsonify(error='Not found'),404
  return jsonify(batch=dict(b),events=[dict(r) for r in c.execute('SELECT * FROM events WHERE batch=? ORDER BY id',(ident,))])
@app.post('/api/batches/<ident>/events')
def event(ident):
 d=request.get_json(silent=True) or {}; stage=d.get('stage'); note=d.get('note','')
 if stage not in ['Collected','Transported','Received','Retail'] or not isinstance(note,str) or len(note)>500: return jsonify(error='Invalid event'),400
 with db() as c:
  if not c.execute('SELECT 1 FROM batches WHERE id=?',(ident,)).fetchone(): return jsonify(error='Not found'),404
  c.execute('INSERT INTO events(batch,stage,note,created) VALUES(?,?,?,?)',(ident,stage,note,now()))
 return jsonify(ok=True),201
@app.get('/api/batches/<ident>/qr')
def qr(ident):
 with db() as c:
  if not c.execute('SELECT 1 FROM batches WHERE id=?',(ident,)).fetchone(): return jsonify(error='Not found'),404
 img=qrcode.make(os.environ.get('PUBLIC_URL',request.host_url.rstrip('/'))+'/?batch='+urllib.parse.quote(ident)); out=io.BytesIO(); img.save(out,format='PNG'); out.seek(0); return send_file(out,mimetype='image/png')
@app.get('/api/market')
def market():
 state=request.args.get('state','West Bengal')[:100]; commodity=request.args.get('commodity','Potato')[:100]; key=os.environ.get('DATA_GOV_API_KEY'); query=json.dumps([state,commodity])
 if key:
  params={'api-key':key,'format':'json','limit':'100','filters[state]':state,'filters[commodity]':commodity}
  try:
   url='https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?'+urllib.parse.urlencode(params)
   with urllib.request.urlopen(url,timeout=12) as r: data=json.load(r)
   records=data.get('records',[])
   if not isinstance(records,list): raise ValueError()
   p={'records':records,'fetched':now(),'source':'AGMARKNET / data.gov.in','cached':False}
   with db() as c: c.execute('INSERT OR REPLACE INTO market_cache VALUES(?,?)',(query,json.dumps(p)))
   return jsonify(p)
  except Exception: pass
 with db() as c: row=c.execute('SELECT payload FROM market_cache WHERE query=?',(query,)).fetchone()
 if row:
  p=json.loads(row['payload']); p['cached']=True; return jsonify(p)
 return jsonify(error='Market feed unavailable. Configure DATA_GOV_API_KEY or try again later.'),503
if __name__=='__main__': app.run(host='0.0.0.0',port=int(os.environ.get('PORT',5001)))
