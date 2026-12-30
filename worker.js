const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" }
});
const fields = ["name","category","position","jerseyNumber","dob","height","basketballStart","joiningYear","status","nationalTeamVerified","nationalTeamDetails","previousClubs","awards","bio","photo"];
function toPublic(row) {
  return { id:row.id, name:row.name, nameEn:row.name_en||"", category:row.category, position:row.position, positionEn:row.position_en||"",
    jerseyNumber:row.jersey_number, dob:row.dob, height:row.height, basketballStart:row.basketball_start,
    basketballStartPlace:row.basketball_start_place||"", basketballStartPlaceEn:row.basketball_start_place_en||"",
    joiningYear:row.joining_year, status:row.status, nationalTeamVerified:row.national_team_verified===1,
    nationalTeamDetails:row.national_team_details, nationalTeamDetailsEn:row.national_team_details_en||"",
    nationalTeamSelectionYear:row.national_team_selection_year||"", nationalTeamSelectionCategory:row.national_team_selection_category||"", nationalTeamSelectionCategoryEn:row.national_team_selection_category_en||"",
    nationalTeamMatches:row.national_team_matches||"", nationalTeamMatchesEn:row.national_team_matches_en||"",
    internationalTravel:row.international_travel||"", internationalTravelEn:row.international_travel_en||"",
    tournamentTitles:row.tournament_titles||"", tournamentTitlesEn:row.tournament_titles_en||"",
    previousClubs:row.previous_clubs, previousClubsEn:row.previous_clubs_en||"",
    awards:row.awards, awardsEn:row.awards_en||"", bio:row.bio, bioEn:row.bio_en||"", photo:row.photo_url };
}

function photoList(value){if(!value)return [];try{const parsed=JSON.parse(value);if(Array.isArray(parsed))return parsed.filter(x=>typeof x==="string"&&x.trim()).slice(0,20);}catch{}return [String(value)];}
function toAnnouncement(r){const photos=photoList(r.poster_url);return {id:r.id,title:r.title,titleEn:r.title_en,roundName:r.round_name,roundNameEn:r.round_name_en,description:r.description||"",descriptionEn:r.description_en||"",eventDate:r.event_date,eventTime:r.event_time||"",venue:r.venue,venueEn:r.venue_en,teams:r.teams||"",teamsEn:r.teams_en||"",registrationDeadline:r.registration_deadline||"",contact:r.contact||"",contactEn:r.contact_en||"",posterUrl:photos[0]||"",posterUrls:photos,status:r.status};}

function toClubContent(r){const photos=photoList(r.image_url);return {id:r.id,type:r.type,title:r.title,titleEn:r.title_en,subtitle:r.subtitle||"",subtitleEn:r.subtitle_en||"",body:r.body||"",bodyEn:r.body_en||"",eventDate:r.event_date||"",venue:r.venue||"",venueEn:r.venue_en||"",imageUrl:photos[0]||"",imageUrls:photos,extra:r.extra||"",extraEn:r.extra_en||"",status:r.status};}
function clean(v) { return v == null ? null : String(v).trim().slice(0,5000); }
function cleanPhoto(v) { return v == null ? null : String(v).trim().slice(0,1500000); }
function trustedProntoUploadUrl(value){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.endsWith(".backblazeb2.com");}
 catch{return false;}
}
function trustedProntoFileUrl(value){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&["cdn.getpronto.io","api.getpronto.io"].includes(u.hostname);}
 catch{return false;}
}
function validStoredPhoto(value){
 if(value==null||String(value).trim()==="")return true;
 let items=[String(value).trim()];
 try{const parsed=JSON.parse(String(value));if(Array.isArray(parsed))items=parsed;}catch{}
 return items.every(item=>typeof item==="string"&&(!item.trim()||trustedProntoFileUrl(item.trim())));
}

const DEFAULT_SITE_CONTENT={
 aboutTitleFa:"درباره کلپ بسکتبال آریا",aboutTitleEn:"ABOUT ARIA BASKETBALL CLUB",
 aboutLeadFa:"یک خانواده ورزشی با باور به استعداد، تعهد و فرصت برابر برای پیشرفت.",aboutLeadEn:"A sporting family built on talent, commitment and equal opportunity to grow.",
 aboutBodyFa:"کلپ بسکتبال آریا (ABC) در هرات، افغانستان فعالیت می‌کند. هدف ما فراهم‌کردن فضای سالم ورزشی، شناسایی و پرورش استعدادهای جوان و تقویت ارزش‌هایی چون احترام، مسئولیت‌پذیری و کار گروهی.",aboutBodyEn:"Aria Basketball Club (ABC) is based in Herat, Afghanistan. Our aim is to create a positive sporting environment, identify and develop young talent, and strengthen values such as respect, responsibility and teamwork.",
 value1Fa:"انضباط",value1En:"DISCIPLINE",value2Fa:"کار تیمی",value2En:"TEAMWORK",value3Fa:"پیشرفت",value3En:"GROWTH",
 addressFa:"هرات، افغانستان\nبرای معلومات، همکاری و ارتباطات رسمی با مدیریت کلپ تماس بگیرید.",addressEn:"Herat, Afghanistan\nFor information, partnerships and official enquiries, please contact the club management.",
 contactFa:"شماره تماس، ایمیل و شبکه‌های اجتماعی رسمی پس از تأیید مدیریت در این بخش درج می‌شود.",contactEn:"Official phone number, email and social media links will be published here once confirmed by club management.",
 ctaTitleFa:"یک تیم، یک هدف، یک خانواده",ctaTitleEn:"ONE TEAM. ONE GOAL. ONE FAMILY.",
 ctaBodyFa:"برای آگاهی از فعالیت‌ها و خبرهای کلپ بسکتبال آریا با ما در تماس باشید.",ctaBodyEn:"Get in touch to learn more about Aria Basketball Club and our activities.",
 footerFa:"هرات، افغانستان · انضباط، تلاش، افتخار",footerEn:"HERAT, AFGHANISTAN · DISCIPLINE, EFFORT, PRIDE",facebookUrl:"",instagramUrl:"",youtubeUrl:"",tiktokUrl:""
};
const OWNER_EMAIL = "asdat21@gmail.com";
const SESSION_HOURS = 12;
const bytesToHex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2,"0")).join("");
const randomToken = n => bytesToHex(crypto.getRandomValues(new Uint8Array(n)));
async function digest(value){return bytesToHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));}
async function passwordHash(password,salt){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:100000,hash:"SHA-256"},key,256);return bytesToHex(bits);}
function cookieValue(request,name){const raw=request.headers.get("Cookie")||"";const part=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));return part?decodeURIComponent(part.slice(name.length+1)):"";}
function sameOrigin(request){const origin=request.headers.get("Origin");if(!origin)return request.method==="GET";try{return new URL(origin).host===new URL(request.url).host;}catch{return false;}}
async function sessionUser(request,env){const token=cookieValue(request,"aria_admin_session");if(!token)return null;const hash=await digest(token);const row=await env.DB.prepare("SELECT u.id,u.email,u.role,u.active FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP AND u.active=1").bind(hash).first();return row||null;}
async function ensureTrashTable(env){
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_trash (id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, title TEXT NOT NULL, record_json TEXT NOT NULL, deleted_by_email TEXT NOT NULL, deleted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
}
async function moveToTrash(env,table,entityType,id,user){
 const allowed={players:"player",tournament_announcements:"announcement",club_content:"club_content"};
 if(allowed[table]!==entityType)throw new Error("Unsupported trash entity");
 const row=await env.DB.prepare('SELECT * FROM "'+table+'" WHERE id=?').bind(id).first();
 if(!row)return false;
 await ensureTrashTable(env);
 const title=String(row.name||row.title||"بدون عنوان").slice(0,180);
 await env.DB.prepare("INSERT INTO admin_trash(id,entity_type,entity_id,title,record_json,deleted_by_email) VALUES(?,?,?,?,?,?)")
  .bind(crypto.randomUUID(),entityType,id,title,JSON.stringify(row),user?.email||"مدیر").run();
 await env.DB.prepare('DELETE FROM "'+table+'" WHERE id=?').bind(id).run();
 return true;
}
async function writeAudit(request,env,action,entityType,entityId,summary){
 try{
  const user=await sessionUser(request,env);if(!user)return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_activity_log (id TEXT PRIMARY KEY, user_id TEXT, user_email TEXT NOT NULL, user_role TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, summary TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
  await env.DB.prepare("INSERT INTO admin_activity_log(id,user_id,user_email,user_role,action,entity_type,entity_id,summary) VALUES(?,?,?,?,?,?,?,?)")
   .bind(crypto.randomUUID(),user.id,user.email,user.role,action,entityType,entityId||"",String(summary||"").slice(0,220)).run();
 }catch(error){console.error("Audit log write failed",String(error?.message||error));}
}
async function authorized(request,env){const user=await sessionUser(request,env);if(user)return user;const owner=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' LIMIT 1").first();if(!owner&&env.ADMIN_API_KEY&&request.headers.get("x-admin-key")===env.ADMIN_API_KEY)return {id:"legacy",email:OWNER_EMAIL,role:"owner",legacy:true};return null;}
function sessionCookie(token){return "aria_admin_session="+encodeURIComponent(token)+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+(SESSION_HOURS*3600);}
let playerSchemaReady=null;
async function ensurePlayerSchema(env){
 if(!playerSchemaReady){
  playerSchemaReady=(async()=>{
   await env.DB.prepare(`CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,name TEXT NOT NULL,name_en TEXT,category TEXT NOT NULL CHECK(category IN ('senior','youth','junior','former')),
    position TEXT,position_en TEXT,jersey_number TEXT,dob TEXT,height TEXT,basketball_start TEXT,joining_year TEXT,
    status TEXT NOT NULL DEFAULT 'current' CHECK(status IN ('current','former')),national_team_verified INTEGER NOT NULL DEFAULT 0,
    national_team_details TEXT,national_team_details_en TEXT,previous_clubs TEXT,previous_clubs_en TEXT,awards TEXT,awards_en TEXT,
    bio TEXT,bio_en TEXT,photo_url TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   )`).run();
   const info=await env.DB.prepare("PRAGMA table_info(players)").all();
   const cols=new Set((info.results||[]).map(row=>row.name));
   const additions=[["name_en","TEXT"],["position_en","TEXT"],["height","TEXT"],["basketball_start","TEXT"],["basketball_start_place","TEXT"],["basketball_start_place_en","TEXT"],["national_team_selection_year","TEXT"],["national_team_selection_category","TEXT"],["national_team_selection_category_en","TEXT"],["national_team_matches","TEXT"],["national_team_matches_en","TEXT"],["international_travel","TEXT"],["international_travel_en","TEXT"],["tournament_titles","TEXT"],["tournament_titles_en","TEXT"],["national_team_details_en","TEXT"],["previous_clubs_en","TEXT"],["awards_en","TEXT"],["bio_en","TEXT"]];
   for(const [name,type] of additions)if(!cols.has(name)){
    try{await env.DB.prepare('ALTER TABLE players ADD COLUMN "'+name+'" '+type).run();}
    catch(error){
     const refreshed=await env.DB.prepare("PRAGMA table_info(players)").all();
     if(!(refreshed.results||[]).some(row=>row.name===name))throw error;
    }
   }
   if(cols.has("height_cm"))await env.DB.prepare("UPDATE players SET height=CAST(height_cm AS TEXT) WHERE height IS NULL AND height_cm IS NOT NULL").run();
   if(cols.has("basketball_start_year"))await env.DB.prepare("UPDATE players SET basketball_start=CAST(basketball_start_year AS TEXT) WHERE basketball_start IS NULL AND basketball_start_year IS NOT NULL").run();
   await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified,category)").run();
   await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_players_name ON players(name)").run();
  })().catch(error=>{playerSchemaReady=null;throw error;});
 }
 return playerSchemaReady;
}

export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/")) {
   if(url.pathname==="/api/players" || url.pathname.startsWith("/api/players/") || url.pathname==="/api/national-players" || url.pathname==="/api/club-players") await ensurePlayerSchema(env);
   if(url.pathname==="/api/auth/status" && request.method==="GET"){
    const owner=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' AND active=1 LIMIT 1").first();
    const user=await sessionUser(request,env);
    return json({setupRequired:!owner,ownerEmail:OWNER_EMAIL,user:user?{email:user.email,role:user.role}:null});
   }
   if(url.pathname==="/api/auth/setup" && request.method==="POST"){
    if(env.PREVIEW_MODE==="true")return json({error:"فعال‌سازی حساب مدیر در محیط آزمایشی غیرفعال است."},403);
    try {
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const existing=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' LIMIT 1").first();
    if(existing)return json({error:"حساب مدیر اصلی قبلاً ساخته شده است."},409);
    const d=await request.json();
    const submittedEmail=String(d.email||"").trim().toLowerCase(); if(submittedEmail!==OWNER_EMAIL)return json({error:"ایمیل واردشده با ایمیل مدیر اصلی در تنظیمات سایت برابر نیست. ایمیل باید "+OWNER_EMAIL+" باشد."},401); const configuredKey=String(env.ADMIN_API_KEY||"").trim(); const suppliedKey=String(d.bootstrapKey||"").trim(); if(!configuredKey)return json({error:"در Worker فعال سایت، Secret با نام دقیق ADMIN_API_KEY تنظیم نشده است. آن را در تنظیمات خود Worker اضافه کنید."},500); if(!suppliedKey || suppliedKey!==configuredKey)return json({error:"کلید واردشده با Secret فعال ADMIN_API_KEY در Worker یکسان نیست. مقدار Secret را تغییر ندهید؛ ابتدا مطمئن شوید در همان Worker با نام دقیق ADMIN_API_KEY ثبت شده است."},401);
    if(typeof d.password!=="string"||d.password.length<12)return json({error:"رمز عبور باید حداقل ۱۲ حرف داشته باشد."},400);
    const salt=randomToken(16),hash=await passwordHash(d.password,salt),id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO admin_users(id,email,password_hash,password_salt,role,active) VALUES(?,?,?,?,'owner',1)").bind(id,OWNER_EMAIL,hash,salt).run();
    const token=randomToken(32),tokenHash=await digest(token);
    await env.DB.prepare("INSERT INTO admin_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+12 hours'))").bind(crypto.randomUUID(),id,tokenHash).run();
    return new Response(JSON.stringify({ok:true,user:{email:OWNER_EMAIL,role:"owner"}}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":sessionCookie(token)}});

    } catch(error) {
     return json({error:"خطای داخلی فعال‌سازی: "+String(error?.message||error||"نامشخص").slice(0,240)},500);
    }
   }
   if(url.pathname==="/api/auth/login" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const d=await request.json(),email=String(d.email||"").trim().toLowerCase(),ip=request.headers.get("CF-Connecting-IP")||"unknown";
    const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_login_attempts WHERE email=? AND ip_address=? AND attempted_at>datetime('now','-15 minutes') AND success=0").bind(email,ip).first();
    if((recent?.n||0)>=5)return json({error:"تلاش‌های ورود زیاد بوده است. ۱۵ دقیقه بعد دوباره تلاش کنید."},429);
    const user=await env.DB.prepare("SELECT * FROM admin_users WHERE email=? AND active=1").bind(email).first();
    const valid=!!user&&typeof d.password==="string"&&await passwordHash(d.password,user.password_salt)===user.password_hash;
    await env.DB.prepare("INSERT INTO admin_login_attempts(email,ip_address,success) VALUES(?,?,?)").bind(email,ip,valid?1:0).run();
    if(!valid)return json({error:"ایمیل یا رمز عبور نادرست است."},401);
    const token=randomToken(32),tokenHash=await digest(token);
    await env.DB.prepare("INSERT INTO admin_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+12 hours'))").bind(crypto.randomUUID(),user.id,tokenHash).run();
    return new Response(JSON.stringify({ok:true,user:{email:user.email,role:user.role}}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":sessionCookie(token)}});
   }
   if(url.pathname==="/api/auth/reset-password" && request.method==="POST"){
    try {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
     const d=await request.json();
     const email=String(d.email||"").trim().toLowerCase();
     const configuredKey=String(env.ADMIN_API_KEY||"").trim();
     const suppliedKey=String(d.recoveryKey||"").trim();
     if(email!==OWNER_EMAIL)return json({error:"ایمیل مدیر اصلی درست نیست."},401);
     if(!configuredKey)return json({error:"کلید ADMIN_API_KEY در تنظیمات Worker موجود نیست."},500);
     if(!suppliedKey||suppliedKey!==configuredKey)return json({error:"کلید بازیابی با ADMIN_API_KEY برابر نیست."},401);
     if(typeof d.password!=="string"||d.password.length<12)return json({error:"رمز جدید باید حداقل ۱۲ کاراکتر داشته باشد."},400);
     const owner=await env.DB.prepare("SELECT id,email FROM admin_users WHERE role='owner' AND active=1 LIMIT 1").first();
     if(!owner)return json({error:"حساب مدیر اصلی هنوز ساخته نشده است."},404);
     const salt=randomToken(16),hash=await passwordHash(d.password,salt);
     await env.DB.prepare("UPDATE admin_users SET password_hash=?,password_salt=? WHERE id=? AND role='owner'").bind(hash,salt,owner.id).run();
     await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(owner.id).run();
     const token=randomToken(32),tokenHash=await digest(token);
     await env.DB.prepare("INSERT INTO admin_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+12 hours'))").bind(crypto.randomUUID(),owner.id,tokenHash).run();
     return new Response(JSON.stringify({ok:true,user:{email:owner.email,role:"owner"}}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":sessionCookie(token)}});
    } catch(error) {
     return json({error:"بازیابی رمز انجام نشد: "+String(error?.message||error||"نامشخص").slice(0,200)},500);
    }
   }
   if(url.pathname==="/api/auth/logout" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const token=cookieValue(request,"aria_admin_session");if(token)await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await digest(token)).run();
    return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":"aria_admin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"}});
   }
   if(url.pathname==="/api/auth/users" && request.method==="GET"){
    const user=await sessionUser(request,env);if(!user||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی است."},403);
    const {results=[]}=await env.DB.prepare("SELECT id,email,role,active,created_at FROM admin_users ORDER BY created_at").all();return json(results);
   }
   if(url.pathname==="/api/auth/users" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);if(!user||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی است."},403);
    const d=await request.json(),email=String(d.email||"").trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email===OWNER_EMAIL)return json({error:"ایمیل ویرایشگر معتبر نیست."},400);
    if(typeof d.password!=="string"||d.password.length<12)return json({error:"رمز عبور باید حداقل ۱۲ حرف داشته باشد."},400);
    const salt=randomToken(16),hash=await passwordHash(d.password,salt);
    try{await env.DB.prepare("INSERT INTO admin_users(id,email,password_hash,password_salt,role,active) VALUES(?,?,?,?,'editor',1)").bind(crypto.randomUUID(),email,hash,salt).run();}catch{return json({error:"این ایمیل قبلاً ثبت شده یا ذخیره ناموفق بود."},409);}
    await writeAudit(request,env,"create","editor",null,"حساب ویرایشگر ساخته شد: "+email);
    return json({ok:true});
   }
   if(url.pathname.startsWith("/api/auth/users/") && request.method==="DELETE"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);if(!user||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی است."},403);
    const id=decodeURIComponent(url.pathname.split("/").pop());
    await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(id).run();
    const result=await env.DB.prepare("DELETE FROM admin_users WHERE id=? AND role='editor'").bind(id).run();
    if(!result.meta.changes)return json({error:"حساب ویرایشگر پیدا نشد."},404);
    await writeAudit(request,env,"delete","editor",id,"حساب ویرایشگر حذف شد.");return json({ok:true});
   }

   if(request.method==="OPTIONS") return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,PUT,DELETE,OPTIONS","access-control-allow-headers":"content-type,x-admin-key"}});
   if(url.pathname==="/api/uploads" && request.method==="POST") {
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    if(!env.GETPRONTO_API_KEY) return json({error:"کلید Get Pronto در Cloudflare تنظیم نشده است."},503);
    let form;
    try { form=await request.formData(); } catch { return json({error:"فایل عکس دریافت نشد."},400); }
    const file=form.get("photo");
    if(!file || typeof file.arrayBuffer!=="function") return json({error:"لطفاً یک فایل انتخاب کنید."},400);
    const mime=String(file.type||"").toLowerCase();
    const allowedImages=["image/jpeg","image/png","image/gif","image/webp","image/avif"];
    const allowedVideos=["video/mp4","video/webm","video/quicktime","video/3gpp"];
    const isImage=allowedImages.includes(mime);
    const isVideo=allowedVideos.includes(mime);
    if(!file.size) return json({error:"فایل انتخاب‌شده خالی است."},400);
    if(!isImage && !isVideo) return json({error:"فرمت فایل پشتیبانی نمی‌شود. عکس: JPG، PNG، GIF، WebP یا AVIF؛ ویدیو: MP4، MOV یا WebM."},400);
    const maxBytes=isVideo?50*1024*1024:10*1024*1024;
    if(file.size>maxBytes) return json({error:isVideo?"حجم ویدیو باید کمتر از ۵۰ مگابایت باشد.":"حجم عکس باید کمتر از ۱۰ مگابایت باشد."},400);
    if(isImage){
      const sig=new Uint8Array(await file.slice(0,16).arrayBuffer());
      const starts=(bytes)=>bytes.every((value,index)=>sig[index]===value);
      const isJpeg=starts([0xff,0xd8,0xff]);
      const isPng=starts([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]);
      const isGif=starts([0x47,0x49,0x46,0x38,0x37,0x61])||starts([0x47,0x49,0x46,0x38,0x39,0x61]);
      const isWebp=starts([0x52,0x49,0x46,0x46])&&sig[8]===0x57&&sig[9]===0x45&&sig[10]===0x42&&sig[11]===0x50;
      const brand=String.fromCharCode(...sig.slice(4,12));
      const isAvif=brand.startsWith("ftypavif")||brand.startsWith("ftypavis");
      const signatureMatches=(mime==="image/jpeg"&&isJpeg)||(mime==="image/png"&&isPng)||(mime==="image/gif"&&isGif)||(mime==="image/webp"&&isWebp)||(mime==="image/avif"&&isAvif);
      if(!signatureMatches)return json({error:"محتوای فایل با فرمت عکس اعلام‌شده مطابقت ندارد."},400);
    }
    if(isVideo){
      const sig=new Uint8Array(await file.slice(0,16).arrayBuffer());
      const isWebm=sig[0]===0x1a&&sig[1]===0x45&&sig[2]===0xdf&&sig[3]===0xa3;
      const isIsoBmff=sig[4]===0x66&&sig[5]===0x74&&sig[6]===0x79&&sig[7]===0x70;
      const signatureMatches=(mime==="video/webm"&&isWebm)||(["video/mp4","video/quicktime","video/3gpp"].includes(mime)&&isIsoBmff);
      if(!signatureMatches)return json({error:"محتوای فایل با فرمت ویدیوی اعلام‌شده مطابقت ندارد."},400);
    }
    const safeName=String(file.name|| (isVideo?"aria-club-video.mp4":"aria-player.jpg")).replace(/[^a-zA-Z0-9._-]/g,"-").slice(-100);
    const auth={"Authorization":"ApiKey "+env.GETPRONTO_API_KEY,"Content-Type":"application/json"};
    try {
      const presign=await fetch("https://api.getpronto.io/v1/upload/presign",{
        method:"POST",
        headers:auth,
        body:JSON.stringify({
          filename:safeName,
          mimetype:mime,
          size:file.size,
          customFilename:"aria-"+(isVideo?"video-":"image-")+Date.now()+"-"+safeName,
          folderName:isVideo?"aria-videos":"aria-players"
        })
      });
      const p=await presign.json();
      if(!presign.ok || typeof p.uploadUrl!=="string" || typeof p.pendingUploadId!=="string" || !p.pendingUploadId) {
        const message=p.message||p.error||"Get Pronto آدرس آپلود را نداد. کلید API را بررسی کنید.";
        return json({error:message},presign.status===401||presign.status===403?presign.status:502);
      }
      if(!trustedProntoUploadUrl(p.uploadUrl))return json({error:"آدرس فضای ذخیره‌سازی از دامنهٔ معتبر دریافت نشد."},502);
      const sent=await fetch(p.uploadUrl,{
        method:"PUT",
        redirect:"error",
        headers:{"Content-Type":mime},
        body:file
      });
      if(!sent.ok) return json({error:"ارسال فایل به فضای ابری ناموفق بود."},502);
      const confirmed=await fetch("https://api.getpronto.io/v1/upload/confirm",{
        method:"POST",
        headers:auth,
        body:JSON.stringify({pendingUploadId:p.pendingUploadId})
      });
      const c=await confirmed.json();
      const deliveryUrl=c.file?.rawUrl||c.file?.secureUrl;
      if(!confirmed.ok || !c.file || typeof c.file.id!=="string" || !trustedProntoFileUrl(deliveryUrl)) {
        const message=c.message||c.error||"تأیید ذخیره فایل ناموفق بود یا نشانی فایل معتبر نبود.";
        return json({error:message},confirmed.status===401||confirmed.status===403?confirmed.status:502);
      }
      return json({ok:true,url:deliveryUrl,fileId:c.file.id});
    } catch(e) {
      return json({error:"ارتباط با Get Pronto برقرار نشد. لطفاً دوباره تلاش کنید."},502);
    }
   }
   if(!env.DB) return json({error:"D1 binding is not configured"},503);
   if(url.pathname==="/api/contact" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    try{
     const d=await request.json(); if(d.website)return json({ok:true});
     const name=String(d.name||"").trim().slice(0,100),email=String(d.email||"").trim().slice(0,160),subject=String(d.subject||"").trim().slice(0,180),message=String(d.message||"").trim().slice(0,4000);
     if(name.length<2||!email.includes("@")||!email.includes(".")||message.length<10)return json({error:"نام، ایمیل معتبر و پیام حداقل ۱۰ حرفی الزامی است."},400);
     await env.DB.prepare("CREATE TABLE IF NOT EXISTS contact_messages (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
     const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE created_at >= datetime('now','-10 minutes') AND email=?").bind(email).first();
     if((recent?.n||0)>=3)return json({error:"لطفاً چند دقیقه بعد دوباره تلاش کنید."},429);
     await env.DB.prepare("INSERT INTO contact_messages (id,name,email,subject,message) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(),name,email,subject||"پیام از وب‌سایت",message).run(); return json({ok:true});
    }catch(e){return json({error:"ثبت پیام انجام نشد. لطفاً بعداً دوباره تلاش کنید."},500);}
   }
   if(url.pathname==="/api/admin/contact-messages" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS contact_messages (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    const {results=[]}=await env.DB.prepare("SELECT id,name,email,subject,message,status,created_at FROM contact_messages ORDER BY CASE status WHEN 'unread' THEN 0 ELSE 1 END,created_at DESC LIMIT 500").all(); return json(results);
   }
   if(url.pathname.startsWith("/api/admin/contact-messages/") && request.method==="PATCH"){
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401); const d=await request.json(); if(!["read","unread"].includes(d.status))return json({error:"وضعیت نامعتبر است."},400);
    await env.DB.prepare("UPDATE contact_messages SET status=? WHERE id=?").bind(d.status,decodeURIComponent(url.pathname.split("/").pop())).run(); return json({ok:true});
   }
   if(url.pathname.startsWith("/api/admin/contact-messages/") && request.method==="DELETE"){
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401); await env.DB.prepare("DELETE FROM contact_messages WHERE id=?").bind(decodeURIComponent(url.pathname.split("/").pop())).run(); return json({ok:true});
   }

   if(url.pathname==="/api/membership" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    try{
     const d=await request.json();if(d.website)return json({ok:true});
     const name=String(d.name||"").trim().slice(0,120),phone=String(d.phone||"").trim().slice(0,40),email=String(d.email||"").trim().slice(0,160),category=String(d.category||"").trim(),position=String(d.position||"").trim().slice(0,80),age=String(d.age||"").trim().slice(0,3),message=String(d.message||"").trim().slice(0,1200);
     if(name.length<3||phone.length<7||!["senior","youth","junior","supporter"].includes(category))return json({error:"نام، شماره تماس و دسته عضویت را درست تکمیل کنید."},400);
     if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:"ایمیل معتبر نیست."},400);
     if(age&&(!/^\d{1,2}$/.test(age)||Number(age)<6||Number(age)>99))return json({error:"سن باید بین ۶ تا ۹۹ باشد."},400);
     if(!d.consent)return json({error:"برای ارسال درخواست، موافقت با بررسی معلومات الزامی است."},400);
     await env.DB.prepare("CREATE TABLE IF NOT EXISTS membership_applications (id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT NOT NULL DEFAULT '',category TEXT NOT NULL,position TEXT NOT NULL DEFAULT '',age TEXT NOT NULL DEFAULT '',message TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
     const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM membership_applications WHERE created_at>=datetime('now','-10 minutes') AND phone=?").bind(phone).first();
     if((recent?.n||0)>=2)return json({error:"درخواست شما قبلاً ثبت شده است؛ لطفاً بعداً تلاش کنید."},429);
     await env.DB.prepare("INSERT INTO membership_applications(id,name,phone,email,category,position,age,message) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),name,phone,email,category,position,age,message).run();
     return json({ok:true});
    }catch(e){return json({error:"ثبت درخواست عضویت انجام نشد. لطفاً بعداً دوباره تلاش کنید."},500);}
   }
   if(url.pathname==="/api/admin/membership-applications" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS membership_applications (id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT NOT NULL DEFAULT '',category TEXT NOT NULL,position TEXT NOT NULL DEFAULT '',age TEXT NOT NULL DEFAULT '',message TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    const {results=[]}=await env.DB.prepare("SELECT id,name,phone,email,category,position,age,message,status,created_at FROM membership_applications ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,created_at DESC LIMIT 500").all();return json(results);
   }
   if(url.pathname.startsWith("/api/admin/membership-applications/") && request.method==="PATCH"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    let d;try{d=await request.json();}catch{return json({error:"معلومات نامعتبر است."},400);}
    if(!["pending","approved","joined","rejected"].includes(d.status))return json({error:"وضعیت نامعتبر است."},400);
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const result=await env.DB.prepare("UPDATE membership_applications SET status=? WHERE id=?").bind(d.status,id).run();
    await writeAudit(request,env,"update","membership_application",id,"وضعیت درخواست عضویت تغییر کرد: "+d.status);
    return json({ok:true,changes:result.meta?.changes||0});
   }
   if(url.pathname.startsWith("/api/admin/membership-applications/") && request.method==="DELETE"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const result=await env.DB.prepare("DELETE FROM membership_applications WHERE id=?").bind(id).run();
    await writeAudit(request,env,"delete","membership_application",id,"درخواست عضویت حذف شد.");
    return json({ok:true,changes:result.meta?.changes||0});
   }
   if(url.pathname==="/api/club-players" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM players WHERE status IN ('current','former') ORDER BY CASE category WHEN 'senior' THEN 1 WHEN 'youth' THEN 2 WHEN 'junior' THEN 3 WHEN 'former' THEN 4 ELSE 5 END,name").all();
    return json(results.map(toPublic));
   }
   if(url.pathname==="/api/national-players" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM players WHERE national_team_verified=1 AND status='current' AND category IN ('senior','youth','junior') ORDER BY CASE category WHEN 'senior' THEN 1 WHEN 'youth' THEN 2 WHEN 'junior' THEN 3 ELSE 4 END,name").all();
    return json(results.map(toPublic));
   }
   if(url.pathname==="/api/players" && request.method==="GET") {
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const {results=[]}=await env.DB.prepare("SELECT * FROM players ORDER BY name").all();
    return json(results.map(toPublic));
   }
   if((url.pathname==="/api/players" || url.pathname.startsWith("/api/players/")) && ["POST","PUT"].includes(request.method)) {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const data=await request.json();
    if(!data.name || !["senior","youth","junior","former"].includes(data.category)) return json({error:"نام و کتگوری معتبر الزامی است."},400);
    if(data.photo&&!trustedProntoFileUrl(String(data.photo).trim()))return json({error:"لینک عکس بازیکن باید از فضای ذخیره‌سازی معتبر کلپ باشد."},400);
    const id=url.pathname==="/api/players" ? crypto.randomUUID() : decodeURIComponent(url.pathname.split("/").pop());
    const vals=[clean(data.name),clean(data.nameEn),clean(data.category),clean(data.position),clean(data.positionEn),clean(data.jerseyNumber),clean(data.dob),clean(data.height),clean(data.basketballStart),clean(data.basketballStartPlace),clean(data.basketballStartPlaceEn),clean(data.joiningYear),clean(data.status)||"current",data.nationalTeamVerified?1:0,clean(data.nationalTeamDetails),clean(data.nationalTeamDetailsEn),clean(data.nationalTeamSelectionYear),clean(data.nationalTeamSelectionCategory),clean(data.nationalTeamSelectionCategoryEn),clean(data.nationalTeamMatches),clean(data.nationalTeamMatchesEn),clean(data.internationalTravel),clean(data.internationalTravelEn),clean(data.tournamentTitles),clean(data.tournamentTitlesEn),clean(data.previousClubs),clean(data.previousClubsEn),clean(data.awards),clean(data.awardsEn),clean(data.bio),clean(data.bioEn),cleanPhoto(data.photo)];
    if(request.method==="POST") {
      await env.DB.prepare("INSERT INTO players (id,name,name_en,category,position,position_en,jersey_number,dob,height,basketball_start,basketball_start_place,basketball_start_place_en,joining_year,status,national_team_verified,national_team_details,national_team_details_en,national_team_selection_year,national_team_selection_category,national_team_selection_category_en,national_team_matches,national_team_matches_en,international_travel,international_travel_en,tournament_titles,tournament_titles_en,previous_clubs,previous_clubs_en,awards,awards_en,bio,bio_en,photo_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...vals).run();
    } else {
      await env.DB.prepare("UPDATE players SET name=?,name_en=?,category=?,position=?,position_en=?,jersey_number=?,dob=?,height=?,basketball_start=?,basketball_start_place=?,basketball_start_place_en=?,joining_year=?,status=?,national_team_verified=?,national_team_details=?,national_team_details_en=?,national_team_selection_year=?,national_team_selection_category=?,national_team_selection_category_en=?,national_team_matches=?,national_team_matches_en=?,international_travel=?,international_travel_en=?,tournament_titles=?,tournament_titles_en=?,previous_clubs=?,previous_clubs_en=?,awards=?,awards_en=?,bio=?,bio_en=?,photo_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals,id).run();
    }
    await writeAudit(request,env,request.method==="POST"?"create":"update","player",id,(request.method==="POST"?"بازیکن جدید ثبت شد: ":"مشخصات بازیکن ویرایش شد: ")+clean(data.name));
    return json({ok:true,id});
   }
   if(url.pathname.startsWith("/api/players/") && request.method==="GET") {
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const row=await env.DB.prepare("SELECT * FROM players WHERE id=?").bind(id).first();
    return row?json(toPublic(row)):json({error:"بازیکن پیدا نشد."},404);
   }
   if(url.pathname.startsWith("/api/players/") && request.method==="DELETE") {
    if(!sameOrigin(request)) return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const id=decodeURIComponent(url.pathname.split("/").pop()),user=await sessionUser(request,env);
    const moved=await moveToTrash(env,"players","player",id,user);
    if(!moved)return json({error:"بازیکن پیدا نشد."},404);
    await writeAudit(request,env,"trash","player",id,"بازیکن به سطل زباله منتقل شد.");
    return json({ok:true,deleted:1,trashed:true});
   }

   if(url.pathname==="/api/tournament-announcements" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM tournament_announcements WHERE status IN ('published','archived') ORDER BY event_date DESC, created_at DESC").all();
    return json(results.map(toAnnouncement));
   }
   if(url.pathname==="/api/admin/tournament-announcements" && request.method==="GET") {
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const {results=[]}=await env.DB.prepare("SELECT * FROM tournament_announcements ORDER BY created_at DESC").all();
    return json(results.map(toAnnouncement));
   }
   if(url.pathname.startsWith("/api/admin/tournament-announcements/") && request.method==="DELETE") {
    if(!sameOrigin(request)) return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const id=decodeURIComponent(url.pathname.split("/").pop()),user=await sessionUser(request,env);
    const moved=await moveToTrash(env,"tournament_announcements","announcement",id,user);
    if(!moved)return json({error:"اعلان پیدا نشد."},404);
    await writeAudit(request,env,"trash","announcement",id,"اعلان به سطل زباله منتقل شد.");
    return json({ok:true,deleted:1,trashed:true});
   }
   if((url.pathname==="/api/admin/tournament-announcements" || url.pathname.startsWith("/api/admin/tournament-announcements/")) && ["POST","PUT"].includes(request.method)) {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const d=await request.json();
    if(!d.title || !d.titleEn || !d.roundName || !d.roundNameEn || !d.eventDate || !d.venue || !d.venueEn) return json({error:"عنوان، دور مسابقات، تاریخ و محل برگزاری به هر دو زبان الزامی است."},400);
    if(!["draft","published","archived"].includes(d.status)) return json({error:"وضعیت اعلان معتبر نیست."},400);
    const id=url.pathname==="/api/admin/tournament-announcements" ? crypto.randomUUID() : decodeURIComponent(url.pathname.split("/").pop());
    const posterUrls=(Array.isArray(d.posterUrls)?d.posterUrls:(d.posterUrl?[d.posterUrl]:[])).filter(x=>typeof x==="string"&&x.trim()).slice(0,20);
    if(posterUrls.some(x=>!trustedProntoFileUrl(x.trim())))return json({error:"عکس اعلان باید از فضای ذخیره‌سازی معتبر کلپ باشد."},400);
    const values=[clean(d.title),clean(d.titleEn),clean(d.roundName),clean(d.roundNameEn),clean(d.description),clean(d.descriptionEn),clean(d.eventDate),clean(d.eventTime),clean(d.venue),clean(d.venueEn),clean(d.teams),clean(d.teamsEn),clean(d.registrationDeadline),clean(d.contact),clean(d.contactEn),cleanPhoto(JSON.stringify(posterUrls)),clean(d.status)];
    if(request.method==="POST") await env.DB.prepare("INSERT INTO tournament_announcements (id,title,title_en,round_name,round_name_en,description,description_en,event_date,event_time,venue,venue_en,teams,teams_en,registration_deadline,contact,contact_en,poster_url,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...values).run();
    else await env.DB.prepare("UPDATE tournament_announcements SET title=?,title_en=?,round_name=?,round_name_en=?,description=?,description_en=?,event_date=?,event_time=?,venue=?,venue_en=?,teams=?,teams_en=?,registration_deadline=?,contact=?,contact_en=?,poster_url=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...values,id).run();
    await writeAudit(request,env,request.method==="POST"?"create":"update","announcement",id,(request.method==="POST"?"اعلان جدید ثبت شد: ":"اعلان ویرایش شد: ")+clean(d.title));
    return json({ok:true,id});
   }

   if(url.pathname==="/api/admin/trash" && request.method==="GET"){
    const user=await sessionUser(request,env);
    if(!user||user.role!=="owner")return json({error:"مدیریت سطل زباله فقط برای مدیر اصلی مجاز است."},403);
    await ensureTrashTable(env);
    const {results=[]}=await env.DB.prepare("SELECT id,entity_type,entity_id,title,deleted_by_email,deleted_at FROM admin_trash ORDER BY deleted_at DESC LIMIT 500").all();
    return json(results);
   }
   if(url.pathname.startsWith("/api/admin/trash/") && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);
    if(!user||user.role!=="owner")return json({error:"بازیابی فقط برای مدیر اصلی مجاز است."},403);
    await ensureTrashTable(env);
    const trashId=decodeURIComponent(url.pathname.split("/").pop());
    const item=await env.DB.prepare("SELECT * FROM admin_trash WHERE id=?").bind(trashId).first();
    if(!item)return json({error:"مورد در سطل زباله پیدا نشد."},404);
    const tables={player:"players",announcement:"tournament_announcements",club_content:"club_content"};
    const table=tables[item.entity_type];if(!table)return json({error:"نوع اطلاعات قابل بازیابی نیست."},400);
    let record;try{record=JSON.parse(item.record_json);}catch{return json({error:"اطلاعات پشتیبان این مورد خراب است."},500);}
    const allowedColumns={
     players:["id","name","category","position","jersey_number","dob","height","basketball_start","joining_year","status","national_team_verified","national_team_details","previous_clubs","awards","bio","photo_url","created_at","updated_at","name_en","position_en","national_team_details_en","previous_clubs_en","awards_en","bio_en","basketball_start_place","basketball_start_place_en","national_team_selection_year","national_team_selection_category","national_team_selection_category_en","national_team_matches","national_team_matches_en","international_travel","international_travel_en","tournament_titles","tournament_titles_en"],
     tournament_announcements:["id","title","title_en","round_name","round_name_en","description","description_en","event_date","event_time","venue","venue_en","teams","teams_en","registration_deadline","contact","contact_en","poster_url","status","created_at","updated_at"],
     club_content:["id","type","title","title_en","subtitle","subtitle_en","body","body_en","event_date","venue","venue_en","image_url","extra","extra_en","status","created_at","updated_at"]
    };
    const requiredColumns={
     players:["id","name","category","status"],
     tournament_announcements:["id","title","title_en","round_name","round_name_en","event_date","venue","venue_en","status"],
     club_content:["id","type","title","title_en","status"]
    };
    if(!record||typeof record!=="object"||Array.isArray(record)||record.id!==item.entity_id||Object.keys(record).length===0)return json({error:"اطلاعات این مورد معتبر نیست."},500);
    const columns=Object.keys(record);
    if(columns.some(c=>!allowedColumns[table].includes(c))||requiredColumns[table].some(c=>!Object.prototype.hasOwnProperty.call(record,c)))return json({error:"ساختار اطلاعات بازیابی‌شونده با جدول اصلی مطابقت ندارد."},400);
    const photoField=table==="players"?"photo_url":table==="club_content"?"image_url":"poster_url";
    if(!validStoredPhoto(record[photoField]))return json({error:"لینک عکس موجود در نسخه بازیابی‌شونده معتبر نیست."},400);
    const existing=await env.DB.prepare('SELECT id FROM "'+table+'" WHERE id=?').bind(item.entity_id).first();
    if(existing)return json({error:"این مورد از قبل در سایت موجود است؛ ابتدا آن را بررسی کنید."},409);
    const quoted=columns.map(c=>'"'+c.replace(/"/g,'""')+'"').join(",");
    const placeholders=columns.map(()=>"?").join(",");
    await env.DB.prepare('INSERT INTO "'+table+'" ('+quoted+') VALUES ('+placeholders+')').bind(...columns.map(c=>record[c])).run();
    await env.DB.prepare("DELETE FROM admin_trash WHERE id=?").bind(trashId).run();
    await writeAudit(request,env,"restore",item.entity_type,item.entity_id,"مورد از سطل زباله بازیابی شد: "+item.title);
    return json({ok:true,restored:true});
   }
   if(url.pathname.startsWith("/api/admin/trash/") && request.method==="DELETE"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);
    if(!user||user.role!=="owner")return json({error:"حذف همیشگی فقط برای مدیر اصلی مجاز است."},403);
    await ensureTrashTable(env);
    const trashId=decodeURIComponent(url.pathname.split("/").pop());
    const item=await env.DB.prepare("SELECT id,entity_type,entity_id,title FROM admin_trash WHERE id=?").bind(trashId).first();
    if(!item)return json({error:"مورد پیدا نشد."},404);
    await env.DB.prepare("DELETE FROM admin_trash WHERE id=?").bind(trashId).run();
    await writeAudit(request,env,"permanent_delete",item.entity_type,item.entity_id,"مورد برای همیشه از سطل زباله حذف شد: "+item.title);
    return json({ok:true,permanentlyDeleted:true});
   }

   if(url.pathname==="/api/admin/activity-log" && request.method==="GET"){
    const user=await sessionUser(request,env);
    if(!user||user.role!=="owner")return json({error:"مشاهده تاریخچه فقط برای مدیر اصلی مجاز است."},403);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_activity_log (id TEXT PRIMARY KEY, user_id TEXT, user_email TEXT NOT NULL, user_role TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, summary TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    const {results=[]}=await env.DB.prepare("SELECT id,user_email,user_role,action,entity_type,entity_id,summary,created_at FROM admin_activity_log ORDER BY created_at DESC LIMIT 500").all();
    return json(results);
   }

   if(url.pathname==="/api/admin/backup" && request.method==="GET"){
    const user=await sessionUser(request,env);
    if(!user||user.role!=="owner") return json({error:"دانلود نسخه پشتیبان فقط برای مدیر اصلی مجاز است."},403);
    try {
     const {results:listed=[]}=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
     const excluded=new Set(["admin_users","admin_sessions","admin_login_attempts"]);
     const tables={};
     for(const item of listed){
      const name=String(item.name||"");
      if(!name||excluded.has(name)||name.startsWith("_cf_")) continue;
      const safeName=name.replace(/"/g,'""');
      const {results=[]}=await env.DB.prepare('SELECT * FROM "'+safeName+'"').all();
      tables[name]=results;
     }
     const backup={format:"aria-basketball-club-backup",version:1,exportedAt:new Date().toISOString(),tables};
     return new Response(JSON.stringify(backup,null,2),{headers:{
      "content-type":"application/json; charset=utf-8",
      "content-disposition":'attachment; filename="aria-basketball-backup-'+new Date().toISOString().slice(0,10)+'.json"',
      "cache-control":"no-store"
     }});
    } catch(error) {
     return json({error:"ساخت نسخه پشتیبان ناموفق بود: "+String(error?.message||error||"نامشخص").slice(0,180)},500);
    }
   }

   if(url.pathname==="/api/admin/dashboard" && request.method==="GET"){
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS contact_messages (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    const [players,announcements,coaches,teams,matches,achievements,news,gallery,staff,history,unreadMessages]=await Promise.all([
     env.DB.prepare("SELECT COUNT(*) AS n FROM players").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM tournament_announcements").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='coach'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='team'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='match'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='achievement'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='news'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='gallery'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='staff'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='history'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE status='unread'").first()
    ]);
    return json({players:players?.n||0,announcements:announcements?.n||0,coaches:coaches?.n||0,teams:teams?.n||0,matches:matches?.n||0,achievements:achievements?.n||0,news:news?.n||0,gallery:gallery?.n||0,staff:staff?.n||0,history:history?.n||0,unreadMessages:unreadMessages?.n||0});
   }


   if(url.pathname==="/api/standings" && request.method==="GET"){
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='competition_standings'").first();
    let data={competitions:[]};try{data=JSON.parse(row?.value_json||'{"competitions":[]}');}catch{}
    if(!data||!Array.isArray(data.competitions))data={competitions:[]};
    data.competitions=data.competitions.filter(c=>c.published===true);
    return json(data);
   }
   if(url.pathname==="/api/admin/standings" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='competition_standings'").first();
    let data={competitions:[]};try{data=JSON.parse(row?.value_json||'{"competitions":[]}');}catch{}
    if(!data||!Array.isArray(data.competitions))data={competitions:[]};
    return json(data);
   }
   if(url.pathname==="/api/admin/standings" && request.method==="PUT"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const d=await request.json(),incoming=Array.isArray(d.competitions)?d.competitions:[];
    if(incoming.length>30)return json({error:"حداکثر ۳۰ رقابت قابل ثبت است."},400);
    const competitions=[];
    for(const c of incoming){
     if(!c||!String(c.titleFa||'').trim()||!String(c.titleEn||'').trim())return json({error:"عنوان هر رقابت باید به دری و انگلیسی تکمیل شود."},400);
     if(!Array.isArray(c.teams)||c.teams.length<1||c.teams.length>40)return json({error:"برای هر رقابت حداقل یک و حداکثر ۴۰ تیم ثبت کنید."},400);
     if(c.teams.filter(t=>t&&t.isAria===true).length>1)return json({error:"در هر رقابت فقط یک تیم را به‌عنوان آریا مشخص کنید."},400);
     const teams=[];
     for(const t of c.teams){
      if(!String(t.nameFa||'').trim()||!String(t.nameEn||'').trim())return json({error:"نام هر تیم باید به دری و انگلیسی تکمیل شود."},400);
      const nums=["played","wins","losses","points"].map(k=>Number(t[k]));
      if(nums.some(n=>!Number.isInteger(n)||n<0||n>999))return json({error:"آمار تیم‌ها باید عدد صحیح و مثبت باشد."},400);
      if(nums[1]+nums[2]>nums[0])return json({error:"مجموع برد و باخت نمی‌تواند از تعداد بازی‌ها بیشتر باشد."},400);
      teams.push({nameFa:clean(t.nameFa),nameEn:clean(t.nameEn),played:nums[0],wins:nums[1],losses:nums[2],points:nums[3],isAria:!!t.isAria});
     }
     competitions.push({id:String(c.id||crypto.randomUUID()).slice(0,80),titleFa:clean(c.titleFa),titleEn:clean(c.titleEn),published:c.published===true,teams});
    }
    const data={competitions};
    await env.DB.prepare("INSERT INTO site_settings(setting_key,value_json,updated_at) VALUES('competition_standings',?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(data)).run();
    await writeAudit(request,env,"update","standings","competition_standings","جدول رده‌بندی رقابت‌ها به‌روزرسانی شد.");
    return json({ok:true,data});
   }

   if(url.pathname==="/api/site-content" && request.method==="GET"){
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='site_content'").first();
    let content=DEFAULT_SITE_CONTENT;try{content={...DEFAULT_SITE_CONTENT,...JSON.parse(row?.value_json||"{}")};}catch{}
    return json(content);
   }
   if(url.pathname==="/api/admin/site-content" && request.method==="GET"){
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='site_content'").first();
    let content=DEFAULT_SITE_CONTENT;try{content={...DEFAULT_SITE_CONTENT,...JSON.parse(row?.value_json||"{}")};}catch{}
    return json(content);
   }
   if(url.pathname==="/api/admin/site-content" && request.method==="PUT"){
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const d=await request.json();
    const keys=["aboutTitleFa","aboutTitleEn","aboutLeadFa","aboutLeadEn","aboutBodyFa","aboutBodyEn","value1Fa","value1En","value2Fa","value2En","value3Fa","value3En","addressFa","addressEn","contactFa","contactEn","ctaTitleFa","ctaTitleEn","ctaBodyFa","ctaBodyEn","footerFa","footerEn","facebookUrl","instagramUrl","youtubeUrl","tiktokUrl"];
    const content={};for(const k of keys){content[k]=clean(d[k]);if(!["facebookUrl","instagramUrl","youtubeUrl","tiktokUrl"].includes(k)&&!content[k])return json({error:"تمام خانه‌های دری و انگلیسی باید تکمیل شوند."},400);if(["facebookUrl","instagramUrl","youtubeUrl","tiktokUrl"].includes(k)&&content[k]){try{const u=new URL(content[k]);if(u.protocol!=="https:"&&u.protocol!=="http:")throw new Error();}catch{return json({error:"لینک شبکه‌های اجتماعی باید آدرس معتبر با https:// باشد."},400);}}}
    await env.DB.prepare("INSERT INTO site_settings(setting_key,value_json,updated_at) VALUES('site_content',?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(content)).run();
    await writeAudit(request,env,"update","site_settings","site_content","متن‌های عمومی سایت تغییر کرد.");
    return json({ok:true,content});
   }

   if(url.pathname==="/api/site-settings" && request.method==="GET"){
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='homepage_hero'").first();
    let settings={};try{settings=JSON.parse(row?.value_json||"{}");}catch{}
    return json(settings);
   }
   if(url.pathname==="/api/admin/site-settings" && request.method==="GET"){
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const row=await env.DB.prepare("SELECT value_json FROM site_settings WHERE setting_key='homepage_hero'").first();
    let settings={};try{settings=JSON.parse(row?.value_json||"{}");}catch{}
    return json(settings);
   }
   if(url.pathname==="/api/admin/site-settings" && request.method==="PUT"){
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const d=await request.json();
    const settings={titleFa:clean(d.titleFa),titleEn:clean(d.titleEn),descriptionFa:clean(d.descriptionFa),descriptionEn:clean(d.descriptionEn),logoUrl:clean(d.logoUrl),heroImageUrl:clean(d.heroImageUrl)};
     for(const field of ["logoUrl","heroImageUrl"]){if(settings[field]){try{const u=new URL(settings[field]);if(!["https:","http:"].includes(u.protocol))throw new Error();}catch{return json({error:"آدرس تصویر معتبر نیست."},400);}}}
    if(!settings.titleFa||!settings.titleEn||!settings.descriptionFa||!settings.descriptionEn) return json({error:"هر چهار متن دری و انگلیسی باید تکمیل شود."},400);
    await env.DB.prepare("INSERT INTO site_settings(setting_key,value_json,updated_at) VALUES('homepage_hero',?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(settings)).run();
    await writeAudit(request,env,"update","site_settings","homepage_hero","تنظیمات صفحه اصلی تغییر کرد.");
    return json({ok:true,settings});
   }

   if(url.pathname==="/api/club-content" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM club_content WHERE status='published' ORDER BY event_date DESC, created_at DESC").all();
    return json(results.map(toClubContent));
   }
   if(url.pathname==="/api/admin/club-content" && request.method==="GET") {
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const {results=[]}=await env.DB.prepare("SELECT * FROM club_content ORDER BY created_at DESC").all();
    return json(results.map(toClubContent));
   }
   if(url.pathname.startsWith("/api/admin/club-content/") && request.method==="DELETE") {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    const id=decodeURIComponent(url.pathname.split("/").pop()),user=await sessionUser(request,env);
    const moved=await moveToTrash(env,"club_content","club_content",id,user);
    if(moved)await writeAudit(request,env,"trash","club_content",id,"محتوای کلپ به سطل زباله منتقل شد.");
    return json({ok:true,deleted:moved?1:0,trashed:moved});
   }
   if((url.pathname==="/api/admin/club-content" || url.pathname.startsWith("/api/admin/club-content/")) && ["POST","PUT"].includes(request.method)) {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    let d;try{d=await request.json();}catch{return json({error:"معلومات ارسالی معتبر نیست."},400);}
    if(!["history","staff","coach","referee","team","match","achievement","news","gallery","sponsor"].includes(d.type))return json({error:"نوع محتوا معتبر نیست."},400);
    if(d.type==="match"){
     let match;try{match=JSON.parse(d.extra||"{}");}catch{return json({error:"جزئیات نتیجه مسابقه معتبر نیست."},400);}
     if(!match||match.kind!=="aria_match_v1")return json({error:"جزئیات مسابقه تکمیل نشده است."},400);
     if(!clean(d.subtitle))return json({error:"نام تیم حریف به دری الزامی است."},400);
     if(!clean(match.tournamentFa))return json({error:"نام جام یا رقابت الزامی است."},400);
     const ariaScore=match.scoreAria==null?"":String(match.scoreAria).trim(),opponentScore=match.scoreOpponent==null?"":String(match.scoreOpponent).trim();
     if((ariaScore==="")!==(opponentScore===""))return json({error:"امتیاز هر دو تیم باید هم‌زمان ثبت شود."},400);
     if(ariaScore!==""&&(!Number.isInteger(Number(ariaScore))||!Number.isInteger(Number(opponentScore))||Number(ariaScore)<0||Number(opponentScore)<0||Number(ariaScore)>300||Number(opponentScore)>300))return json({error:"امتیاز هر تیم باید عدد صحیح بین صفر تا ۳۰۰ باشد."},400);
     if(match.opponentLogoUrl&&!trustedProntoFileUrl(match.opponentLogoUrl))return json({error:"لوگوی تیم حریف باید از فضای ذخیره‌سازی معتبر کلپ باشد."},400);
     const mvpNumber=match.mvpNumber==null?"":String(match.mvpNumber).trim();
     if(mvpNumber!==""&&(!Number.isInteger(Number(mvpNumber))||Number(mvpNumber)<0||Number(mvpNumber)>99))return json({error:"شماره پیراهن بهترین بازیکن باید عدد صحیح بین صفر تا ۹۹ باشد."},400);
     if(match.players!=null&&!Array.isArray(match.players))return json({error:"فهرست آمار بازیکنان معتبر نیست."},400);
     const playerStats=Array.isArray(match.players)?match.players:[];
     if(playerStats.length>30)return json({error:"برای هر مسابقه حداکثر ۳۰ ردیف آمار بازیکن ثبت کنید."},400);
     for(const player of playerStats){
      if(!player||typeof player!=="object")return json({error:"ردیف آمار بازیکن معتبر نیست."},400);
      const name=String(player.name||"").trim(),number=String(player.number??"").trim();
      if(!name&&!number)continue;
      if(!name)return json({error:"نام بازیکن در ردیف آمار الزامی است."},400);
      if(number!==""&&(!Number.isInteger(Number(number))||Number(number)<0||Number(number)>99))return json({error:"شماره پیراهن باید عدد صحیح بین صفر تا ۹۹ باشد."},400);
      for(const key of ["points","rebounds","assists","steals","blocks"]){
       const value=String(player[key]??"").trim();
       if(value!==""&&(!Number.isInteger(Number(value))||Number(value)<0||Number(value)>100))return json({error:"آمار انفرادی باید عدد صحیح بین صفر تا ۱۰۰ باشد."},400);
      }
     }
    }
    let title=clean(d.title),titleEn=clean(d.titleEn);
    if(["coach","referee"].includes(d.type)){
     let profile;try{profile=JSON.parse(d.extra||"{}");}catch{return json({error:"معلومات اختصاصی مربی یا داور معتبر نیست."},400);}
     const f=profile&&profile.kind==="aria_profile_v1"&&profile.type===d.type?profile.fields||{}:{};
     const first=clean(f.firstName?.fa),last=clean(f.lastName?.fa);
     if(!first||!last)return json({error:"نام و تخلص به دری الزامی است."},400);
     title=[first,last].join(" ");
     titleEn=[clean(f.firstName?.en)||first,clean(f.lastName?.en)||last].join(" ");
     if(!d.subtitle&&f.role?.fa&&d.type==="coach")d.subtitle=f.role.fa;
     if(!d.subtitleEn&&f.role?.en&&d.type==="coach")d.subtitleEn=f.role.en;
     if(!d.subtitle&&f.grade?.fa&&d.type==="referee")d.subtitle=f.grade.fa;
     if(!d.subtitleEn&&f.grade?.en&&d.type==="referee")d.subtitleEn=f.grade.en;
    }
    if(!title||!titleEn)return json({error:"عنوان به دری و انگلیسی الزامی است."},400);
    if(!["draft","published","archived"].includes(d.status)) return json({error:"وضعیت معتبر نیست."},400);
    const id=url.pathname==="/api/admin/club-content" ? crypto.randomUUID() : decodeURIComponent(url.pathname.split("/").pop());
    const photos=(Array.isArray(d.imageUrls)?d.imageUrls:(d.imageUrl?[d.imageUrl]:[])).filter(x=>typeof x==="string"&&x.trim()).slice(0,["coach","referee"].includes(d.type)?1:20);
    if(photos.some(x=>!trustedProntoFileUrl(x.trim())))return json({error:"عکس‌های این بخش باید از فضای ذخیره‌سازی معتبر کلپ باشند."},400);
    const vals=[clean(d.type),title,titleEn,clean(d.subtitle),clean(d.subtitleEn),clean(d.body),clean(d.bodyEn),clean(d.eventDate),clean(d.venue),clean(d.venueEn),cleanPhoto(JSON.stringify(photos)),clean(d.extra),clean(d.extraEn),clean(d.status)];
    if(request.method==="POST") await env.DB.prepare("INSERT INTO club_content (id,type,title,title_en,subtitle,subtitle_en,body,body_en,event_date,venue,venue_en,image_url,extra,extra_en,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...vals).run();
    else await env.DB.prepare("UPDATE club_content SET type=?,title=?,title_en=?,subtitle=?,subtitle_en=?,body=?,body_en=?,event_date=?,venue=?,venue_en=?,image_url=?,extra=?,extra_en=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals,id).run();
    await writeAudit(request,env,request.method==="POST"?"create":"update","club_content",id,(request.method==="POST"?"محتوای جدید ثبت شد: ":"محتوای کلپ ویرایش شد: ")+clean(d.title)+" ("+clean(d.type)+")");
    return json({ok:true,id});
   }
   return json({error:"Not found"},404);
  }
  if(url.pathname.startsWith("/player/") && request.method==="GET"){
   const playerId=decodeURIComponent(url.pathname.slice("/player/".length));
   if(!playerId||playerId.includes("/"))return new Response("Not found",{status:404});
   const html=\`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>کارت هویت بازیکن | باشگاه بسکتبال آریا</title><style>
   *{box-sizing:border-box}body{margin:0;background:#f3f5f8;color:#17243a;font-family:Tahoma,Arial,sans-serif;padding:22px}.wrap{max-width:760px;margin:auto}.tools{display:flex;gap:10px;justify-content:center;margin:0 auto 18px;flex-wrap:wrap}.btn{border:0;border-radius:7px;padding:11px 18px;background:#102544;color:#fff;font-weight:700;cursor:pointer}.btn.alt{background:#b88b35}.card{position:relative;overflow:hidden;background:linear-gradient(125deg,#0b1d38,#17365d);color:#fff;border:2px solid #c69a43;border-radius:18px;padding:24px;max-width:620px;margin:auto;box-shadow:0 12px 35px #10254424}.brand{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #c69a4377;padding-bottom:12px}.brand b{color:#e7c477;font-size:17px}.brand small{color:#d9e2ee}.main{display:flex;gap:20px;align-items:center;padding:24px 0 16px}.photo{width:132px;height:155px;object-fit:cover;border:3px solid #c69a43;border-radius:9px;background:#e9edf2}.info{flex:1;min-width:0}.info h1{font-size:23px;margin:0 0 7px;overflow-wrap:anywhere}.en{color:#d6deea;font-size:14px;direction:ltr;text-align:right}.meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}.meta div{background:#ffffff12;padding:9px;border-radius:7px}.meta small{display:block;color:#e5c77f;font-size:11px;margin-bottom:4px}.qr{position:absolute;left:22px;bottom:18px;width:105px;height:105px;background:#fff;padding:6px;border-radius:7px}.serial{font-size:10px;color:#d8dfeb;margin-top:16px}.details{background:#fff;border-radius:12px;padding:20px;margin-top:20px}.details h2{font-size:18px;margin:0 0 12px}.detail{display:flex;gap:8px;border-bottom:1px solid #edf0f4;padding:9px 0;line-height:1.7}.detail b{min-width:145px;color:#53647b}.notice{text-align:center;color:#637187;font-size:12px;margin:15px}.error{text-align:center;padding:40px;color:#a12}.hidden{display:none!important}@media(max-width:520px){body{padding:12px}.card{padding:17px}.main{gap:12px}.photo{width:105px;height:130px}.info h1{font-size:18px}.qr{width:82px;height:82px;left:15px;bottom:14px}.meta{grid-template-columns:1fr 1fr}.serial{padding-left:90px}}@media print{body{background:#fff;padding:0}.tools,.notice{display:none!important}.card{box-shadow:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}.details{break-inside:avoid;box-shadow:none}}
   </style></head><body><main class="wrap"><div class="tools"><button class="btn" onclick="window.print()">چاپ کارت / Print</button><button class="btn alt" id="langBtn">English</button></div><section id="card" class="card hidden"><div class="brand"><b>ARIA BASKETBALL CLUB</b><small id="clubLabel">کارت هویت بازیکن</small></div><div class="main"><img id="photo" class="photo" alt="عکس بازیکن"><div class="info"><h1 id="name"></h1><div class="en" id="nameEn"></div><div class="meta"><div><small id="catLabel">کتگوری</small><strong id="category"></strong></div><div><small id="positionLabel">پُست بازی</small><strong id="position"></strong></div><div><small id="numberLabel">شماره پیراهن</small><strong id="number"></strong></div><div><small id="statusLabel">وضعیت</small><strong id="status"></strong></div></div></div></div><img id="qr" class="qr" alt="QR code"><div class="serial" id="serial"></div></section><section id="details" class="details hidden"><h2 id="detailsTitle">مشخصات بازیکن</h2><div id="detailRows"></div></section><p class="notice" id="notice">برای مشاهده معلومات بازیکن، QR Code را اسکن کنید. این صفحه فقط معلومات ثبت‌شده در پروفایل عمومی باشگاه را نشان می‌دهد.</p><p id="error" class="error hidden">مشخصات بازیکن پیدا نشد.</p></main><script>
   const playerId=\${JSON.stringify(playerId)};let player=null,english=false;
   const $=id=>document.getElementById(id),put=(id,value)=>$(id).textContent=value||"—";
   const cats={senior:["بزرگ‌سالان","Senior"],youth:["جوانان","Youth"],junior:["نوجوانان","Junior"],former:["سابق","Former"]};
   const fieldsFa=[["کتگوری","category"],["پُست بازی","position"],["شماره پیراهن","jerseyNumber"],["قد","height"],["تاریخ تولد","dob"],["آغاز بسکتبال","basketballStart"],["محل آغاز","basketballStartPlace"],["سال پیوستن به آریا","joiningYear"],["تجربه تیم ملی","nationalTeamDetails"],["سال انتخاب تیم ملی","nationalTeamSelectionYear"],["کتگوری تیم ملی","nationalTeamSelectionCategory"],["مسابقات ملی","nationalTeamMatches"],["سفرهای ورزشی خارجی","internationalTravel"],["جام‌ها و تورنمنت‌ها","tournamentTitles"],["باشگاه‌های قبلی","previousClubs"],["افتخارات","awards"],["معلومات","bio"]];
   const fieldsEn=[["Category","category"],["Position","positionEn"],["Jersey number","jerseyNumber"],["Height (cm)","height"],["Date of birth","dob"],["Started basketball","basketballStart"],["Started in","basketballStartPlaceEn"],["Joined Aria","joiningYear"],["National team experience","nationalTeamDetailsEn"],["National selection year","nationalTeamSelectionYear"],["National team category","nationalTeamSelectionCategoryEn"],["National team matches","nationalTeamMatchesEn"],["International trips","internationalTravelEn"],["Tournaments","tournamentTitlesEn"],["Previous clubs","previousClubsEn"],["Awards","awardsEn"],["Biography","bioEn"]];
   function render(){
    document.documentElement.lang=english?"en":"fa";document.documentElement.dir=english?"ltr":"rtl";
    $("clubLabel").textContent=english?"PLAYER ID CARD":"کارت هویت بازیکن";$("catLabel").textContent=english?"Category":"کتگوری";$("positionLabel").textContent=english?"Position":"پُست بازی";$("numberLabel").textContent=english?"Jersey No.":"شماره پیراهن";$("statusLabel").textContent=english?"Status":"وضعیت";$("detailsTitle").textContent=english?"Player profile":"مشخصات بازیکن";$("notice").textContent=english?"Scan the QR code to view this player's public profile.":"برای مشاهده معلومات بازیکن، QR Code را اسکن کنید.";
    put("name",english?(player.nameEn||player.name):player.name);put("nameEn",english?player.name:player.nameEn);$("nameEn").style.display=(english?player.name:player.nameEn)?"block":"none";
    const cat=cats[player.category]||["",""];put("category",cat[english?1:0]);put("position",english?(player.positionEn||player.position):player.position);put("number",player.jerseyNumber);put("status",player.status==="former"||player.category==="former"?(english?"Former":"سابق"):(english?"Current":"فعلی"));
    if(player.photo){$("photo").src=player.photo;$("photo").classList.remove("hidden")}else $("photo").classList.add("hidden");
    const rows=$("detailRows");rows.innerHTML="";(english?fieldsEn:fieldsFa).forEach(([label,key])=>{let value=player[key];if(key==="category")value=cat[english?1:0];if(key==="position"&&!english)value=player.position;if(key==="height"&&value)value=english?value+" cm":value+" سانتی‌متر";if(value){const row=document.createElement("div");row.className="detail";const b=document.createElement("b");b.textContent=label;const span=document.createElement("span");span.textContent=value;row.append(b,span);rows.append(row)}});
    $("serial").textContent=(english?"PLAYER PROFILE • ID: ":"شناسه بازیکن • ")+player.id;
    const profileUrl=location.origin+"/player/"+encodeURIComponent(player.id);$("qr").src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=2&data="+encodeURIComponent(profileUrl);
    $("card").classList.remove("hidden");$("details").classList.remove("hidden");$("langBtn").textContent=english?"دری":"English";
   }
   $("langBtn").addEventListener("click",()=>{english=!english;if(player)render()});
   fetch("/api/players/"+encodeURIComponent(playerId),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("missing");return r.json()}).then(p=>{player=p;render()}).catch(()=>{$("error").classList.remove("hidden");$("notice").classList.add("hidden")});
   </script></body></html>\`;
   return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
  }
  return env.ASSETS.fetch(request);
 }
};