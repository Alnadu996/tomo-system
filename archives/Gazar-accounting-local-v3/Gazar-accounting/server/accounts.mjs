// Account IDs and fixture roles occupy separate namespaces. No claimed contact detail links them.
const authError='بيانات الدخول غير صحيحة';
const rounds=210000;
const randomHex=size=>hex(crypto.getRandomValues(new Uint8Array(size)));
function usernameKey(value){return typeof value==='string'?value.normalize('NFKC').trim().toLowerCase().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))):'';}
async function passwordVerifier(password,salt,iterations){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-512',iterations,salt:Uint8Array.from(salt.match(/../g),pair=>parseInt(pair,16))},key,256));
}
async function limitAuth(db,label,limit,secret){
 const now=Date.now(),bucket=await mac(secret,label);
 const row=await db.prepare('INSERT INTO auth_throttle(bucket,count,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count').bind(bucket,now+15*60000,now,now).first();
 check(row.count<=limit,'محاولات كتير. جرّب بعد ربع ساعة.',429);
}
async function exchangeSession(db,req,owner,who,cookie){
 const prior=readToken(req);
 if(prior)await db.prepare('DELETE FROM account_sessions WHERE token_hash=? AND principal=?').bind(await digest(prior),owner).run();
 const value=randomHex(32);
 await db.prepare('INSERT INTO account_sessions(token_hash,principal,subject,expires) VALUES (?,?,?,?)').bind(await digest(value),owner,who,Date.now()+8*3600000).run();
 return json({ok:true},200,{'Set-Cookie':cookie(value)+'; Max-Age=28800'});
}
function readToken(req){return req.headers.get('cookie')?.match(/(?:^|;\s*)gazar_stage=([0-9a-f]{64})(?:;|$)/)?.[1];}
async function authenticate(req,env,owner,body,path,cookie){
 const db=env.DB,network=env.LOCAL_LOOPBACK===true?'loopback':req.headers.get('cf-connecting-ip')||owner;
 await limitAuth(db,'network:'+network,100,env.STAGE_SIGNING_KEY);
 if(path==='/api/login'){
  const {role,code}=body;
  await limitAuth(db,'fixture:'+String(role).slice(0,160),60,env.STAGE_SIGNING_KEY);
  check(Object.hasOwn(names,role)&&typeof code==='string',authError,401);const secret=env['STAGE_'+role.toUpperCase()];
  check(typeof secret==='string'&&secret.length>=24&&equal(await digest(secret),await digest(code)),authError,401);
  return exchangeSession(db,req,owner,role,cookie);
 }
 const username=usernameKey(body.username),password=body.password;
 if(path==='/api/register'){
  await limitAuth(db,'register:'+network,12,env.STAGE_SIGNING_KEY);
  check(/^[\p{L}\p{Nd}_]{3,32}$/u.test(username),'اسم المستخدم من ٣ إلى ٣٢ حرف أو رقم أو شرطة سفلية');
  check(typeof password==='string'&&password.length>=12&&password.length<=128,'كلمة السر من ١٢ إلى ١٢٨ حرف');
  const display=typeof body.name==='string'?body.name.trim().normalize('NFC'):'';
  check(/^[\p{L}\p{M}\p{N} .'-]{1,64}$/u.test(display),'راجع الاسم الظاهر');
  const salt=randomHex(16),verifier=await passwordVerifier(password,salt,rounds),id='customer-'+crypto.randomUUID();
  const created=await db.prepare('INSERT OR IGNORE INTO customer_accounts(id,username,display_name,salt,verifier,iterations) VALUES (?,?,?,?,?,?)').bind(id,username,display,salt,verifier,rounds).run();
  check(created.meta.changes===1,'اسم المستخدم غير متاح',409);
  return exchangeSession(db,req,owner,id,cookie);
 }
 await limitAuth(db,'signin:'+username.slice(0,160),8,env.STAGE_SIGNING_KEY);
 check(typeof password==='string'&&password.length>0&&password.length<=128,authError,401);
 const account=await db.prepare('SELECT id,salt,verifier,iterations FROM customer_accounts WHERE username=?').bind(username).first();
 const actual=await passwordVerifier(password,account?.salt||'09'.repeat(16),account?.iterations||rounds);
 check(equal(actual,account?.verifier||'00'.repeat(32))&&account,authError,401);
 return exchangeSession(db,req,owner,account.id,cookie);
}
