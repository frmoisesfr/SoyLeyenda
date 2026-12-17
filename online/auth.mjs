// Access for game accounts. The existing Sites identity remains separate.
// Cookie values, email addresses and recovery codes are not stored in D1.
const encoder=new TextEncoder()
const cookieName='__Host-soyleyenda'
const ttl=7*24*3600
const scheme='pbkdf2-sha512-3x100000-v1'
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)))
const digest=async text=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(text)))
const error=(status,code)=>{throw Response.json({error:code},{status,headers:{'Cache-Control':'no-store'}})}
const cookie=(value,seconds)=>cookieName+'='+value+'; Path=/; Max-Age='+seconds+'; Secure; HttpOnly; SameSite=Lax'
function emailOf(raw){
  const email=typeof raw==='string'?raw.trim().toLowerCase():''
  const parts=email.split('@')
  const labels=parts[1]?.split('.')||[]
  if(parts.length!==2||email.length>254||!parts[0]||parts[0].length>64||
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(parts[0])||/^[.]|[.]$|[.][.]/.test(parts[0])||
    labels.length<2||labels.some(p=>!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(p))||
    labels.at(-1).length<2)error(400,'email')
  return email
}
async function derive(password,salt){
  // Workers limits each PBKDF2 call to 100,000 iterations. Each stage
  // takes the previous result as input with a separate salt label.
  let bytes=encoder.encode(password)
  for(let stage=0;stage<3;stage++){
    const key=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits'])
    bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-512',iterations:100000,
      salt:encoder.encode(salt+'-'+stage)},key,256)
  }
  return hex(bytes)
}
function matches(a,b){
  if(a.length!==b.length)return false
  let diff=0
  for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i)
  return diff===0
}
async function throttle(db,key,limit,now){
  const value=await db.prepare(`INSERT INTO login_limits(bucket,attempts,expires) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET
    attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END
    RETURNING attempts`).bind(key,now+600000,now,now).first()
  if(value.attempts>limit)error(429,'limitLogin')
}
export async function identity(request,db,now){
  const native=request.headers.get('oai-authenticated-user-id')
  if(native)return {owner:native,via:'sites'}
  const token=(request.headers.get('cookie')||'').split(';').map(k=>k.trim())
    .find(k=>k.startsWith(cookieName+'='))?.slice(cookieName.length+1)
  if(!/^[a-f0-9]{64}$/.test(token||''))return {}
  const tokenHash=await digest(token)
  const session=await db.prepare(`SELECT s.owner FROM player_sessions s JOIN credentials c ON s.owner=c.owner
    WHERE s.token_hash=? AND s.expires>? AND s.generation=c.salt`).bind(tokenHash,now).first()
  return session?{owner:session.owner,via:'email',tokenHash}:{}
}
export async function authenticate({op,who,db,now,data,ip,save,respond}){
  if(op==='logout'){
    if(who.tokenHash)await db.prepare('DELETE FROM player_sessions WHERE token_hash=?').bind(who.tokenHash).run()
    return respond({ok:true},200,{'Set-Cookie':cookie('',0)})
  }
  if(op==='link'){
    if(who.via!=='sites')error(401,'signin')
    const profile=await db.prepare('SELECT alias FROM profiles WHERE owner=?').bind(who.owner).first()
    if(!profile||profile.alias!==data?.alias)error(403,'account')
  }else if(who.owner)error(409,'signedIn')
  const email=emailOf(data?.email)
  const emailKey=await digest('soy-leyenda/email/'+email)
  if(ip)await throttle(db,await digest('network/'+ip),80,now)
  await throttle(db,op+'/'+emailKey,op==='signup'?6:12,now)
  if(typeof data.password!=='string'||data.password.length>128||data.password.trim().length<12)error(400,'password')
  const password=data.password
  if(op==='signup'||op==='link'){
    if(op==='signup'&&(typeof data.alias!=='string'||!/^[a-zA-Z0-9_]{3,18}$/.test(data.alias)))error(400,'alias')
  }
  const salt=random(16),recovery=random(20),token=random(32)
  const tokenHash=await digest(token)
  const signup=op==='signup',link=op==='link'
  let owner,progress,generation=salt
  const statements=[]
  if(signup||link){
    owner=signup?'player:'+crypto.randomUUID():who.owner
    if(signup){
      progress=save(data.progress)
      statements.push(db.prepare('INSERT INTO profiles(owner,alias,saved,progress) VALUES (?,?,?,?)')
        .bind(owner,data.alias,now,JSON.stringify(progress)))
    }
    const verifier=await derive(password,salt)
    statements.push(db.prepare('INSERT INTO credentials(email_key,owner,salt,verifier,recovery_hash,scheme) VALUES (?,?,?,?,?,?)')
      .bind(emailKey,owner,salt,verifier,await digest(recovery),scheme))
  }else{
    const cred=await db.prepare('SELECT owner,salt,verifier,scheme,recovery_hash FROM credentials WHERE email_key=?').bind(emailKey).first()
    if(op==='login'){
      const verifier=await derive(password,cred?.salt||salt)
      if(!cred||cred.scheme!==scheme||!matches(cred.verifier,verifier))error(401,'invalid')
      owner=cred.owner
      generation=cred.salt
    }else if(op==='recover'){
      const code=typeof data.code==='string'?data.code.replace(/[\s-]/g,'').toLowerCase():''
      if(!/^[a-f0-9]{40}$/.test(code)||!cred||!matches(cred.recovery_hash,await digest(code)))error(400,'badCode')
      owner=cred.owner
      const changed=await db.prepare(`UPDATE credentials SET salt=?, verifier=?, recovery_hash=?, scheme=?
        WHERE owner=? AND recovery_hash=? RETURNING owner`)
        .bind(salt,await derive(password,salt),await digest(recovery),scheme,owner,cred.recovery_hash).first()
      if(!changed)error(400,'badCode')
      // All existing sessions have the old generation and become invalid.
    }else error(404,'route')
  }
  if(!link)statements.push(db.prepare('INSERT INTO player_sessions(token_hash,owner,generation,expires) VALUES(?,?,?,?)')
    .bind(tokenHash,owner,generation,now+ttl*1000))
  statements.push(db.prepare('DELETE FROM login_limits WHERE bucket=? OR expires<=?').bind(op+'/'+emailKey,now),
    db.prepare('DELETE FROM player_sessions WHERE expires<=?').bind(now))
  try{await db.batch(statements)}catch(e){
    if((signup||link)&&/unique constraint/i.test(String(e)))error(409,'unavailable')
    throw e
  }
  const result={ok:true}
  if(op!=='login')result.recovery=recovery.match(/.{5}/g).join('-')
  return respond(result,signup?201:200,link?{}:{'Set-Cookie':cookie(token,ttl)})
}
