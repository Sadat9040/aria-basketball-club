const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "strict-transport-security": "max-age=31536000"
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...SECURITY_HEADERS, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" }
});
const fields = ["name","category","position","jerseyNumber","dob","height","basketballStart","joiningYear","status","nationalTeamVerified","nationalTeamDetails","previousClubs","awards","bio","photo"];
function toPublic(row) {
  return { id:row.id, name:row.name, nameFa:row.name||"", nameEn:row.name_en||"", category:row.category, position:row.position, positionFa:({senior:"بازیکن بزرگ‌سالان",youth:"بازیکن جوانان",junior:"بازیکن نوجوانان",former:"بازیکن سابق"}[row.category]||"بازیکن"), positionEn:row.position_en||"",
    jerseyNumber:row.jersey_number, dob:row.dob, height:row.height, basketballStart:row.basketball_start,
    basketballStartPlace:row.basketball_start_place||"", basketballStartPlaceEn:row.basketball_start_place_en||"",
    joiningYear:row.joining_year, status:row.status, nationalTeamVerified:row.national_team_verified===1,
    nationalTeamDetails:row.national_team_details, nationalTeamDetailsEn:row.national_team_details_en||"",
    nationalTeamSelectionYear:row.national_team_selection_year||"", nationalTeamSelectionCategory:row.national_team_selection_category||"", nationalTeamSelectionCategoryEn:row.national_team_selection_category_en||"",
    nationalTeamMatches:row.national_team_matches||"", nationalTeamMatchesEn:row.national_team_matches_en||"",
    internationalTravel:row.international_travel||"", internationalTravelEn:row.international_travel_en||"",
    tournamentTitles:row.tournament_titles||"", tournamentTitlesEn:row.tournament_titles_en||"",
    previousClubs:row.previous_clubs, previousClubsEn:row.previous_clubs_en||"",
    awards:row.awards, awardsEn:row.awards_en||"", bio:row.bio, bioEn:row.bio_en||"", photo:row.photo_url, cardNumber:row.card_number||null, cardIssuedAt:row.card_issued_at||"", cardExpiresAt:row.card_expires_at||"" };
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
const twoFactorSchemaReady=new Map();
async function ensureTwoFactorSchema(env){
 const mode=String(env.PREVIEW_MODE||"false");
 if(!twoFactorSchemaReady.has(mode)){
  const ready=(async()=>{
   const info=await env.DB.prepare("PRAGMA table_info(admin_users)").all(),columns=new Set((info.results||[]).map(row=>row.name));
   if(!columns.has("totp_enabled"))await env.DB.prepare("ALTER TABLE admin_users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0").run();
   if(!columns.has("totp_secret_enc"))await env.DB.prepare("ALTER TABLE admin_users ADD COLUMN totp_secret_enc TEXT").run();
   if(!columns.has("totp_pending_enc"))await env.DB.prepare("ALTER TABLE admin_users ADD COLUMN totp_pending_enc TEXT").run();
   if(!columns.has("totp_last_step"))await env.DB.prepare("ALTER TABLE admin_users ADD COLUMN totp_last_step INTEGER NOT NULL DEFAULT 0").run();
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_login_challenges(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,purpose TEXT NOT NULL CHECK(purpose IN ('login','enroll')),expires_at TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_totp_recovery_codes(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,code_hash TEXT NOT NULL,used_at TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_email_login_challenges(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,code_hash TEXT NOT NULL,expires_at TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,sent_at TEXT NOT NULL,used_at TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
   await env.DB.prepare("CREATE TABLE IF NOT EXISTS d1_migrations(name TEXT PRIMARY KEY,applied_at INTEGER NOT NULL DEFAULT (unixepoch()))").run();
   await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations(name) VALUES('0010_admin_two_factor.sql')").run();
   await env.DB.prepare("INSERT OR IGNORE INTO d1_migrations(name) VALUES('0011_admin_email_login.sql')").run();
  })().catch(error=>{twoFactorSchemaReady.delete(mode);throw error;});
  twoFactorSchemaReady.set(mode,ready);
 }
 return twoFactorSchemaReady.get(mode);
}
function base32Encode(bytes){
 const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,value=0,out="";
 for(const byte of bytes){value=(value<<8)|byte;bits+=8;while(bits>=5){out+=alphabet[(value>>>(bits-5))&31];bits-=5;}}
 if(bits)out+=alphabet[(value<<(5-bits))&31];return out;
}
function base32Decode(text){
 const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,value=0,out=[];
 for(const c of String(text).toUpperCase().replace(/=|\s/g,"")){const n=alphabet.indexOf(c);if(n<0)throw new Error("Invalid base32");value=(value<<5)|n;bits+=5;if(bits>=8){out.push((value>>>(bits-8))&255);bits-=8;}}
 return new Uint8Array(out);
}
async function totpEncryptionKey(env){
 const secret=String(env.ADMIN_API_KEY||"");if(secret.length<24)throw new Error("ADMIN_API_KEY must contain at least 24 characters to protect 2FA secrets.");
 const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),"HKDF",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:new TextEncoder().encode("aria-basketball-club-totp-v1"),info:new TextEncoder().encode("admin TOTP secret encryption")},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encryptTotpSecret(secret,env){
 const key=await totpEncryptionKey(env),iv=crypto.getRandomValues(new Uint8Array(12));
 const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(secret));
 return bytesToHex(iv)+"."+bytesToHex(encrypted);
}
async function decryptTotpSecret(value,env){
 if(!value)throw new Error("TOTP secret is missing");
 const [ivHex,dataHex]=String(value).split(".");
 const fromHex=x=>new Uint8Array((x.match(/.{2}/g)||[]).map(v=>parseInt(v,16)));
 const key=await totpEncryptionKey(env);
 const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:fromHex(ivHex)},key,fromHex(dataHex));
 return new TextDecoder().decode(plain);
}
async function totpStep(secret,code,nowStep=Math.floor(Date.now()/30000)){
 const clean=String(code||"").replace(/\s|-/g,"");if(!/^\d{6}$/.test(clean))return null;
 const key=await crypto.subtle.importKey("raw",base32Decode(secret),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
 for(const step of [nowStep-1,nowStep,nowStep+1]){
  const msg=new Uint8Array(8);let n=step;for(let i=7;i>=0;i--){msg[i]=n&255;n=Math.floor(n/256);}
  const mac=new Uint8Array(await crypto.subtle.sign("HMAC",key,msg)),offset=mac[mac.length-1]&15;
  const binary=((mac[offset]&127)<<24)|(mac[offset+1]<<16)|(mac[offset+2]<<8)|mac[offset+3];
  if(String(binary%1000000).padStart(6,"0")===clean)return step;
 }
 return null;
}
function twoFactorCookie(token){return "aria_admin_2fa="+encodeURIComponent(token)+"; Path=/api/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=300";}
function clearTwoFactorCookie(){return "aria_admin_2fa=; Path=/api/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=0";}
async function createTwoFactorChallenge(env,userId,purpose){
 const token=randomToken(32),hash=await digest(token);
 await env.DB.prepare("INSERT INTO admin_login_challenges(token_hash,user_id,purpose,expires_at,attempts) VALUES(?,?,?,datetime('now','+5 minutes'),0)").bind(hash,userId,purpose).run();
 return token;
}
async function readTwoFactorChallenge(request,env,purpose){
 const token=cookieValue(request,"aria_admin_2fa");if(!token)return null;
 const hash=await digest(token);
 const row=await env.DB.prepare("SELECT c.token_hash,c.user_id,c.purpose,c.attempts,u.email,u.role,u.active,u.totp_enabled,u.totp_secret_enc,u.totp_pending_enc,u.totp_last_step FROM admin_login_challenges c JOIN admin_users u ON u.id=c.user_id WHERE c.token_hash=? AND c.expires_at>CURRENT_TIMESTAMP AND u.active=1").bind(hash).first();
 return row&&(!purpose||row.purpose===purpose)?{...row,tokenHash:hash}:null;
}
async function reserveTwoFactorAttempt(env,challenge){
 const row=await env.DB.prepare("UPDATE admin_login_challenges SET attempts=attempts+1 WHERE token_hash=? AND attempts<5 AND expires_at>CURRENT_TIMESTAMP RETURNING attempts").bind(challenge.tokenHash).first();
 return Number(row?.attempts||0);
}
async function sendEmailGateway(env,payload){
 const url=String(env.ARIA_EMAIL_GATEWAY_URL||"").trim(),token=String(env.ARIA_EMAIL_GATEWAY_TOKEN||"");
 if(!url||!token)throw new Error("Email gateway is not configured");
 const response=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...payload,token}),signal:AbortSignal.timeout(8000),redirect:"follow"});
 if(!response.ok)throw new Error("Email gateway HTTP "+response.status);
 const result=await response.json().catch(()=>null);
 if(!result||result.ok!==true)throw new Error("Email gateway rejected request");
 return result;
}
async function notifyOwnerOfLogin(env,user){
 try{
  const timestamp=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kabul",dateStyle:"medium",timeStyle:"medium"}).format(new Date());
  await sendEmailGateway(env,{action:"notify_owner_login",editorEmail:user.email,role:user.role,timestamp});
 }catch(error){console.error("admin_login_owner_notification_failed",String(error?.message||error).slice(0,160));}
}
async function issueAdminSession(env,user,extra={}){
 const token=randomToken(32),hash=await digest(token);
 await env.DB.prepare("INSERT INTO admin_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+12 hours'))").bind(crypto.randomUUID(),user.id,hash).run();
 await notifyOwnerOfLogin(env,user);
 const headers=new Headers({"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":sessionCookie(token)});headers.append("set-cookie",clearTwoFactorCookie());return new Response(JSON.stringify({ok:true,user:{email:user.email,role:user.role},twoFactorEnabled:true,...extra}),{headers});
}
async function makeRecoveryCodes(env,userId){
 const codes=[];
 for(let i=0;i<10;i++){const raw=randomToken(10).toUpperCase(),code=raw.match(/.{1,5}/g).join("-");codes.push(code);await env.DB.prepare("INSERT INTO admin_totp_recovery_codes(id,user_id,code_hash) VALUES(?,?,?)").bind(crypto.randomUUID(),userId,await digest(raw)).run();}
 return codes;
}
function cookieValue(request,name){const raw=request.headers.get("Cookie")||"";const part=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="));if(!part)return "";const value=part.slice(name.length+1);try{return decodeURIComponent(value);}catch{return value;}}
function sameOrigin(request){const origin=request.headers.get("Origin");if(!origin)return request.method==="GET";try{return new URL(origin).host===new URL(request.url).host;}catch{return false;}}
async function sessionUser(request,env){const token=cookieValue(request,"aria_admin_session");if(!token)return null;const hash=await digest(token);const row=await env.DB.prepare("SELECT u.id,u.email,u.role,u.active,u.totp_enabled,u.totp_last_step FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP AND u.active=1").bind(hash).first();return row||null;}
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
async function authorized(request,env){const user=await sessionUser(request,env);if(user&&user.totp_enabled===1)return user;const owner=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' LIMIT 1").first();if(!owner&&env.ADMIN_API_KEY&&request.headers.get("x-admin-key")===env.ADMIN_API_KEY)return {id:"legacy",email:OWNER_EMAIL,role:"owner",legacy:true};return null;}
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
   const additions=[["name_en","TEXT"],["position_en","TEXT"],["height","TEXT"],["card_number","INTEGER"],["card_issued_at","TEXT"],["card_expires_at","TEXT"],["basketball_start","TEXT"],["basketball_start_place","TEXT"],["basketball_start_place_en","TEXT"],["national_team_selection_year","TEXT"],["national_team_selection_category","TEXT"],["national_team_selection_category_en","TEXT"],["national_team_matches","TEXT"],["national_team_matches_en","TEXT"],["international_travel","TEXT"],["international_travel_en","TEXT"],["tournament_titles","TEXT"],["tournament_titles_en","TEXT"],["national_team_details_en","TEXT"],["previous_clubs_en","TEXT"],["awards_en","TEXT"],["bio_en","TEXT"]];
   for(const [name,type] of additions)if(!cols.has(name)){
    try{await env.DB.prepare('ALTER TABLE players ADD COLUMN "'+name+'" '+type).run();}
    catch(error){
     const refreshed=await env.DB.prepare("PRAGMA table_info(players)").all();
     if(!(refreshed.results||[]).some(row=>row.name===name))throw error;
    }
   }
   if(cols.has("height_cm"))await env.DB.prepare("UPDATE players SET height=CAST(height_cm AS TEXT) WHERE height IS NULL AND height_cm IS NOT NULL").run();
   if(cols.has("basketball_start_year"))await env.DB.prepare("UPDATE players SET basketball_start=CAST(basketball_start_year AS TEXT) WHERE basketball_start IS NULL AND basketball_start_year IS NOT NULL").run();
   await env.DB.prepare("UPDATE players SET card_number=(SELECT COUNT(*) FROM players AS p2 WHERE p2.created_at<players.created_at OR (p2.created_at=players.created_at AND p2.id<=players.id)) WHERE card_number IS NULL").run();
   await env.DB.prepare("UPDATE players SET card_issued_at=COALESCE(card_issued_at,date('now')),card_expires_at=COALESCE(card_expires_at,date(COALESCE(card_issued_at,date('now')),'+1 year'))").run();
   await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_players_card_number ON players(card_number)").run();
   await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_players_national ON players(national_team_verified,category)").run();
   await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_players_name ON players(name)").run();
  })().catch(error=>{playerSchemaReady=null;throw error;});
 }
 return playerSchemaReady;
}

async function ensureMembershipSchema(env){
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS membership_applications (id TEXT PRIMARY KEY,name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT NOT NULL DEFAULT '',category TEXT NOT NULL,position TEXT NOT NULL DEFAULT '',age TEXT NOT NULL DEFAULT '',message TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
 const info=await env.DB.prepare("PRAGMA table_info(membership_applications)").all();
 if(!(info.results||[]).some(row=>row.name==="player_id")){
  try{await env.DB.prepare("ALTER TABLE membership_applications ADD COLUMN player_id TEXT").run();}
  catch(error){const refreshed=await env.DB.prepare("PRAGMA table_info(membership_applications)").all();if(!(refreshed.results||[]).some(row=>row.name==="player_id"))throw error;}
 }
}
async function ensureAnalyticsSchema(env){
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS site_analytics_daily (day TEXT NOT NULL, section TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,section))").run();
 await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_site_analytics_day ON site_analytics_daily(day)").run();
}
async function ensureAcademySchema(env){
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS academy_programs (
  id TEXT PRIMARY KEY,title_fa TEXT NOT NULL,title_en TEXT NOT NULL,age_group_fa TEXT NOT NULL,age_group_en TEXT NOT NULL,
  description_fa TEXT NOT NULL DEFAULT '',description_en TEXT NOT NULL DEFAULT '',schedule_fa TEXT NOT NULL DEFAULT '',schedule_en TEXT NOT NULL DEFAULT '',
  venue_fa TEXT NOT NULL DEFAULT '',venue_en TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
 )`).run();
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS academy_applications (
  id TEXT PRIMARY KEY,program_id TEXT,name TEXT NOT NULL,phone TEXT NOT NULL,email TEXT NOT NULL DEFAULT '',age TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','accepted','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(program_id) REFERENCES academy_programs(id) ON DELETE SET NULL
 )`).run();
 await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_academy_programs_status ON academy_programs(status,created_at)").run();
 await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_academy_applications_status ON academy_applications(status,created_at)").run();
}

export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/")) {
   if(url.pathname!=="/api/auth/status"){
    try{await ensureTwoFactorSchema(env);}catch(error){
     console.error("admin_auth_schema_init_failed",error);
     return json({error:"آماده‌سازی جدول‌های امنیتی مدیر انجام نشد. کد تشخیصی را برای پشتیبانی ارسال کنید.",diagnostic:"AUTH_SCHEMA_INIT_FAILED"},503);
    }
   }
   if(url.pathname==="/api/players" || url.pathname.startsWith("/api/players/") || url.pathname==="/api/national-players" || url.pathname==="/api/club-players" || url.pathname==="/api/player-stats") await ensurePlayerSchema(env);
   if(url.pathname==="/api/auth/status" && request.method==="GET"){
    try{
     const owner=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' AND active=1 LIMIT 1").first();
     const user=await sessionUser(request,env);
     // Safe diagnostics: never return or log the secret or its length.
     const configured=typeof env.ADMIN_API_KEY==="string" && env.ADMIN_API_KEY.trim().length>0;
     let encryptionReady=false, secretLengthValid=false;
     if(configured){
      secretLengthValid=env.ADMIN_API_KEY.trim().length>=24;
      if(secretLengthValid){
       try{await totpEncryptionKey(env);encryptionReady=true;}
       catch(error){console.error("admin_totp_key_diagnostic_failed",String(error?.name||"Error"));}
      }
     }
     return json({ok:true,setupRequired:!owner,user:user?{email:user.email,role:user.role,twoFactorEnabled:user.totp_enabled===1}:null,totpDiagnostics:{adminApiKeyConfigured:configured,secretLengthValid,encryptionKeyDerivationReady:encryptionReady}});
    }catch(error){
     console.error("admin_auth_status_failed",error);
     return json({ok:false,error:"وضعیت ورود مدیر از دیتابیس خوانده نشد. اتصال D1 و جدول‌های امنیتی را بررسی کنید.",diagnostic:"AUTH_STATUS_READ_FAILED"},503);
    }
   }
   if(url.pathname==="/api/auth/setup" && request.method==="POST"){
    // Preview setup is allowed only through the normal owner bootstrap checks below:
    // same-origin, empty owner slot, rate limit, configured ADMIN_API_KEY, fixed OWNER_EMAIL and strong password.
    try {
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const existing=await env.DB.prepare("SELECT id FROM admin_users WHERE role='owner' LIMIT 1").first();
    if(existing)return json({error:"حساب مدیر اصلی قبلاً ساخته شده است."},409);
    const d=await request.json();
    const submittedEmail=String(d.email||"").trim().toLowerCase(),ip=request.headers.get("CF-Connecting-IP")||"unknown";
    const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_login_attempts WHERE email=? AND ip_address=? AND attempted_at>datetime('now','-15 minutes') AND success=0").bind(submittedEmail,ip).first();
    if((recent?.n||0)>=5)return json({error:"تلاش‌های فعال‌سازی زیاد بوده است. ۱۵ دقیقه بعد دوباره تلاش کنید."},429);
    const configuredKey=String(env.ADMIN_API_KEY||"").trim(),suppliedKey=String(d.bootstrapKey||"").trim();
    if(!configuredKey)return json({error:"در Worker فعال سایت، Secret با نام دقیق ADMIN_API_KEY تنظیم نشده است. آن را در تنظیمات خود Worker اضافه کنید."},500);
    if(submittedEmail!==OWNER_EMAIL){await env.DB.prepare("INSERT INTO admin_login_attempts(email,ip_address,success) VALUES(?,?,0)").bind(submittedEmail,ip).run();return json({error:"ایمیل واردشده با ایمیل مدیر اصلی در تنظیمات سایت برابر نیست. ایمیل باید "+OWNER_EMAIL+" باشد."},401);}
    if(!suppliedKey||suppliedKey!==configuredKey){await env.DB.prepare("INSERT INTO admin_login_attempts(email,ip_address,success) VALUES(?,?,0)").bind(submittedEmail,ip).run();return json({error:"کلید واردشده با Secret فعال ADMIN_API_KEY در Worker یکسان نیست. مقدار Secret را تغییر ندهید؛ ابتدا مطمئن شوید در همان Worker با نام دقیق ADMIN_API_KEY ثبت شده است."},401);}
    if(typeof d.password!=="string"||d.password.length<12)return json({error:"رمز عبور باید حداقل ۱۲ حرف داشته باشد."},400);
    const salt=randomToken(16),hash=await passwordHash(d.password,salt),id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO admin_users(id,email,password_hash,password_salt,role,active) VALUES(?,?,?,?,'owner',1)").bind(id,OWNER_EMAIL,hash,salt).run();
    const challenge=await createTwoFactorChallenge(env,id,"enroll");
    return new Response(JSON.stringify({ok:true,requiresEnrollment:true,user:{email:OWNER_EMAIL,role:"owner"}}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":twoFactorCookie(challenge)}});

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
    const purpose=user.totp_enabled===1?"login":"enroll",challenge=await createTwoFactorChallenge(env,user.id,purpose);
    return new Response(JSON.stringify({ok:true,requiresTwoFactor:purpose==="login",requiresEnrollment:purpose==="enroll",user:{email:user.email,role:user.role}}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","set-cookie":twoFactorCookie(challenge)}});
   }
   if(url.pathname==="/api/auth/2fa/setup" && request.method==="POST"){
    let setupStage="origin";
    try{
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    setupStage="challenge";
    let challenge=await readTwoFactorChallenge(request,env,"enroll");
    const session=await sessionUser(request,env),userId=challenge?.user_id||session?.id;
    if(!userId)return json({error:"مرحله فعال‌سازی دومرحله‌ای منقضی شده است. دوباره وارد شوید."},401);
    setupStage="user_lookup";
    const user=await env.DB.prepare("SELECT id,email,role,totp_enabled FROM admin_users WHERE id=? AND active=1").bind(userId).first();
    if(!user||user.totp_enabled===1)return json({error:"تأیید دومرحله‌ای قبلاً فعال شده است."},409);
    let challengeCookie=null;
    if(!challenge){
     await env.DB.prepare("DELETE FROM admin_login_challenges WHERE user_id=? AND purpose='enroll'").bind(userId).run();
     challengeCookie=await createTwoFactorChallenge(env,userId,"enroll");
    }
    setupStage="secret_encryption";
    const secret=base32Encode(crypto.getRandomValues(new Uint8Array(20))),encrypted=await encryptTotpSecret(secret,env);
    setupStage="secret_save";
    await env.DB.prepare("UPDATE admin_users SET totp_pending_enc=? WHERE id=?").bind(encrypted,userId).run();
    const uri="otpauth://totp/"+encodeURIComponent("Aria Basketball Club:"+user.email)+"?secret="+secret+"&issuer="+encodeURIComponent("Aria Basketball Club")+"&algorithm=SHA1&digits=6&period=30";
    const headers=new Headers({"content-type":"application/json; charset=utf-8","cache-control":"no-store"});
    if(challengeCookie)headers.set("set-cookie",twoFactorCookie(challengeCookie));
    return new Response(JSON.stringify({ok:true,secret,otpauthUri:uri,email:user.email}),{headers});
    }catch(error){
     console.error("admin_totp_setup_failed",setupStage,error);
     return json({error:"راه‌اندازی Authenticator در مرحله "+setupStage+" ناکام شد. دوباره وارد شوید و اگر تکرار شد کد تشخیصی را ارسال کنید.",diagnostic:"TOTP_SETUP_"+setupStage.toUpperCase()},500);
    }
   }
   if(url.pathname==="/api/auth/2fa/confirm" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const challenge=await readTwoFactorChallenge(request,env,"enroll");
    if(!challenge)return json({error:"مرحله فعال‌سازی دومرحله‌ای منقضی شده است. دوباره وارد شوید."},401);
    const userId=challenge.user_id,d=await request.json(),user=await env.DB.prepare("SELECT id,email,role,totp_pending_enc,totp_last_step,totp_enabled FROM admin_users WHERE id=? AND active=1").bind(userId).first();
    if(!user||user.totp_enabled===1||!user.totp_pending_enc)return json({error:"ابتدا کد راه‌اندازی را دریافت کنید."},400);
    if(!await reserveTwoFactorAttempt(env,challenge))return json({error:"تعداد تلاش‌ها زیاد شد. دوباره وارد شوید."},429);
    const secret=await decryptTotpSecret(user.totp_pending_enc,env),step=await totpStep(secret,d.code);
    if(step===null||step<=Number(user.totp_last_step||0))return json({error:"کد تأیید نادرست یا قبلاً استفاده‌شده است."},401);
    const enabled=await env.DB.prepare("UPDATE admin_users SET totp_enabled=1,totp_secret_enc=totp_pending_enc,totp_pending_enc=NULL,totp_last_step=? WHERE id=? AND active=1 AND totp_enabled=0 AND totp_pending_enc=? AND totp_last_step<?").bind(step,userId,user.totp_pending_enc,step).run();
    if((enabled.meta?.changes||0)!==1)return json({error:"راه‌اندازی هم‌زمان انجام شده یا کد قبلاً استفاده شده است. دوباره وارد شوید."},409);
    await env.DB.prepare("DELETE FROM admin_totp_recovery_codes WHERE user_id=?").bind(userId).run();
    await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(userId).run();
    const recoveryCodes=await makeRecoveryCodes(env,userId);
    if(challenge)await env.DB.prepare("DELETE FROM admin_login_challenges WHERE token_hash=?").bind(challenge.tokenHash).run();
    return issueAdminSession(env,user,{recoveryCodes});
   }
   if(url.pathname==="/api/auth/email/start" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const challenge=await readTwoFactorChallenge(request,env,"login");
    if(!challenge)return json({error:"مرحله ورود منقضی شده است. دوباره وارد شوید."},401);
    const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0");
    const codeHash=await digest(challenge.tokenHash+":"+code);
    const sent=await env.DB.prepare("INSERT INTO admin_email_login_challenges(token_hash,user_id,code_hash,expires_at,attempts,sent_at) VALUES(?,?,?,datetime('now','+5 minutes'),0,CURRENT_TIMESTAMP) ON CONFLICT(token_hash) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0,sent_at=CURRENT_TIMESTAMP,used_at=NULL WHERE admin_email_login_challenges.sent_at<=datetime('now','-60 seconds') AND admin_email_login_challenges.used_at IS NULL RETURNING token_hash").bind(challenge.tokenHash,challenge.user_id,codeHash).first();
    if(!sent)return json({error:"برای دریافت کد جدید، یک دقیقه صبر کنید."},429);
    try{
     await sendEmailGateway(env,{action:"send_login_code",email:challenge.email,code,expiresMinutes:5});
     return json({ok:true,message:"کد ورود به ایمیل حساب شما ارسال شد."});
    }catch(error){
     await env.DB.prepare("UPDATE admin_email_login_challenges SET sent_at=datetime('now','-61 seconds') WHERE token_hash=? AND used_at IS NULL").bind(challenge.tokenHash).run();
     console.error("admin_email_otp_send_failed",String(error?.message||error).slice(0,160));
     return json({error:"ارسال ایمیل انجام نشد. تنظیمات دروازه ایمیل را بررسی کنید و دوباره تلاش نمایید."},502);
    }
   }
   if(url.pathname==="/api/auth/email/verify" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const challenge=await readTwoFactorChallenge(request,env,"login");
    if(!challenge)return new Response(JSON.stringify({error:"مرحله ورود منقضی شده است. دوباره وارد شوید."}),{status:401,headers:{"content-type":"application/json","set-cookie":clearTwoFactorCookie()}});
    const d=await request.json(),code=String(d.code||"").trim();
    if(!/^\d{6}$/.test(code))return json({error:"کد باید شش رقم باشد."},400);
    const row=await env.DB.prepare("UPDATE admin_email_login_challenges SET attempts=attempts+1 WHERE token_hash=? AND user_id=? AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP AND attempts<5 RETURNING code_hash").bind(challenge.tokenHash,challenge.user_id).first();
    if(!row)return json({error:"کد ایمیلی منقضی شده یا تعداد تلاش‌ها تمام شده است."},429);
    const accepted=(await digest(challenge.tokenHash+":"+code))===row.code_hash;
    if(!accepted)return json({error:"کد ایمیلی نادرست است."},401);
    const used=await env.DB.prepare("UPDATE admin_email_login_challenges SET used_at=CURRENT_TIMESTAMP WHERE token_hash=? AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP").bind(challenge.tokenHash).run();
    if((used.meta?.changes||0)!==1)return json({error:"این کد قبلاً استفاده شده یا منقضی شده است."},401);
    await env.DB.prepare("DELETE FROM admin_login_challenges WHERE token_hash=?").bind(challenge.tokenHash).run();
    await env.DB.prepare("DELETE FROM admin_email_login_challenges WHERE token_hash=?").bind(challenge.tokenHash).run();
    return issueAdminSession(env,{id:challenge.user_id,email:challenge.email,role:challenge.role});
   }
   if(url.pathname==="/api/auth/2fa/verify" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const challenge=await readTwoFactorChallenge(request,env,"login");
    if(!challenge)return new Response(JSON.stringify({error:"درخواست ورود دومرحله‌ای منقضی شده است. دوباره وارد شوید."}),{status:401,headers:{"content-type":"application/json","set-cookie":clearTwoFactorCookie()}});
    if(!await reserveTwoFactorAttempt(env,challenge)){await env.DB.prepare("DELETE FROM admin_login_challenges WHERE token_hash=?").bind(challenge.tokenHash).run();return json({error:"تعداد تلاش‌ها زیاد شد. دوباره وارد شوید."},429);}
    const d=await request.json();let accepted=false;
    const rawRecovery=String(d.recoveryCode||"").toUpperCase().replace(/[^A-F0-9]/g,"");
    if(rawRecovery.length===20){
     const hash=await digest(rawRecovery),row=await env.DB.prepare("SELECT id FROM admin_totp_recovery_codes WHERE user_id=? AND code_hash=? AND used_at IS NULL").bind(challenge.user_id,hash).first();
     if(row){const used=await env.DB.prepare("UPDATE admin_totp_recovery_codes SET used_at=CURRENT_TIMESTAMP WHERE id=? AND used_at IS NULL").bind(row.id).run();accepted=(used.meta?.changes||0)>0;}
    }else{
     const secret=await decryptTotpSecret(challenge.totp_secret_enc,env),step=await totpStep(secret,d.code);
     if(step!==null&&step>Number(challenge.totp_last_step||0)){const updated=await env.DB.prepare("UPDATE admin_users SET totp_last_step=? WHERE id=? AND totp_last_step<?").bind(step,challenge.user_id,step).run();accepted=(updated.meta?.changes||0)>0;}
    }
    if(!accepted)return json({error:"کد تأیید یا کد بازیابی نادرست است."},401);
    await env.DB.prepare("DELETE FROM admin_login_challenges WHERE token_hash=?").bind(challenge.tokenHash).run();
    return issueAdminSession(env,{id:challenge.user_id,email:challenge.email,role:challenge.role});
   }
   if(url.pathname==="/api/auth/reset-password" && request.method==="POST"){
    try {
     if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
     const d=await request.json();
     const email=String(d.email||"").trim().toLowerCase(),ip=request.headers.get("CF-Connecting-IP")||"unknown";
     const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_login_attempts WHERE email=? AND ip_address=? AND attempted_at>datetime('now','-15 minutes') AND success=0").bind(email,ip).first();
     if((recent?.n||0)>=5)return json({error:"تلاش‌های بازیابی زیاد بوده است. ۱۵ دقیقه بعد دوباره تلاش کنید."},429);
     const configuredKey=String(env.ADMIN_API_KEY||"").trim(),suppliedKey=String(d.recoveryKey||"").trim();
     if(!configuredKey)return json({error:"کلید ADMIN_API_KEY در تنظیمات Worker موجود نیست."},500);
     if(email!==OWNER_EMAIL){await env.DB.prepare("INSERT INTO admin_login_attempts(email,ip_address,success) VALUES(?,?,0)").bind(email,ip).run();return json({error:"ایمیل مدیر اصلی درست نیست."},401);}
     if(!suppliedKey||suppliedKey!==configuredKey){await env.DB.prepare("INSERT INTO admin_login_attempts(email,ip_address,success) VALUES(?,?,0)").bind(email,ip).run();return json({error:"کلید بازیابی با ADMIN_API_KEY برابر نیست."},401);}
     if(typeof d.password!=="string"||d.password.length<12)return json({error:"رمز جدید باید حداقل ۱۲ کاراکتر داشته باشد."},400);
     const owner=await env.DB.prepare("SELECT id,email FROM admin_users WHERE role='owner' AND active=1 LIMIT 1").first();
     if(!owner)return json({error:"حساب مدیر اصلی هنوز ساخته نشده است."},404);
     const salt=randomToken(16),hash=await passwordHash(d.password,salt);
     await env.DB.prepare("UPDATE admin_users SET password_hash=?,password_salt=? WHERE id=? AND role='owner'").bind(hash,salt,owner.id).run();
     await env.DB.prepare("DELETE FROM admin_sessions WHERE user_id=?").bind(owner.id).run();
     await env.DB.prepare("DELETE FROM admin_login_challenges WHERE user_id=?").bind(owner.id).run();
     return json({ok:true,needsLogin:true,message:"رمز تغییر کرد؛ اکنون با رمز جدید و کد دومرحله‌ای وارد شوید."});
    } catch(error) {
     return json({error:"بازیابی رمز انجام نشد: "+String(error?.message||error||"نامشخص").slice(0,200)},500);
    }
   }
   if(url.pathname==="/api/auth/logout" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const token=cookieValue(request,"aria_admin_session");if(token)await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await digest(token)).run();
    const headers=new Headers({"content-type":"application/json","cache-control":"no-store","set-cookie":"aria_admin_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"});headers.append("set-cookie",clearTwoFactorCookie());return new Response(JSON.stringify({ok:true}),{headers});
   }
   if(url.pathname==="/api/auth/users" && request.method==="GET"){
    const user=await sessionUser(request,env);if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی با تأیید دومرحله‌ای فعال است."},403);
    const {results=[]}=await env.DB.prepare("SELECT id,email,role,active,created_at FROM admin_users ORDER BY created_at").all();return json(results);
   }
   if(url.pathname==="/api/auth/users" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی است."},403);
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
    const user=await sessionUser(request,env);if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"این بخش فقط برای مدیر اصلی است."},403);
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
     if(age&&(!/^\\d{1,2}$/.test(age)||Number(age)<6||Number(age)>99))return json({error:"سن باید بین ۶ تا ۹۹ باشد."},400);
     if(!d.consent)return json({error:"برای ارسال درخواست، موافقت با بررسی معلومات الزامی است."},400);
     await ensureMembershipSchema(env);
     const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM membership_applications WHERE created_at>=datetime('now','-10 minutes') AND phone=?").bind(phone).first();
     if((recent?.n||0)>=2)return json({error:"درخواست شما قبلاً ثبت شده است؛ لطفاً بعداً تلاش کنید."},429);
     await env.DB.prepare("INSERT INTO membership_applications(id,name,phone,email,category,position,age,message) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),name,phone,email,category,position,age,message).run();
     return json({ok:true});
    }catch(e){return json({error:"ثبت درخواست عضویت انجام نشد. لطفاً بعداً دوباره تلاش کنید."},500);}
   }
   if(url.pathname==="/api/admin/membership-applications" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureMembershipSchema(env);
    const {results=[]}=await env.DB.prepare("SELECT id,name,phone,email,category,position,age,message,status,created_at,player_id FROM membership_applications ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,created_at DESC LIMIT 500").all();return json(results);
   }
   if(url.pathname.startsWith("/api/admin/membership-applications/") && url.pathname.endsWith("/convert") && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await authorized(request,env);if(!user)return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensurePlayerSchema(env);
     await ensureMembershipSchema(env);
    const id=decodeURIComponent(url.pathname.split("/").slice(-2,-1)[0]);
    const application=await env.DB.prepare("SELECT * FROM membership_applications WHERE id=?").bind(id).first();
    if(!application)return json({error:"درخواست عضویت پیدا نشد."},404);
    if(application.player_id){
     const linked=await env.DB.prepare("SELECT id FROM players WHERE id=?").bind(application.player_id).first();
     if(linked)return json({ok:true,id:linked.id,alreadyConverted:true});
     return json({error:"پیوند بازیکن قبلی پیدا نشد؛ برای جلوگیری از پروفایل تکراری، نیاز به بررسی مدیر دارد."},409);
    }
    if(application.status!=="approved")return json({error:"ابتدا درخواست را تأیید اولیه کنید."},409);
    if(!["senior","youth","junior"].includes(application.category))return json({error:"درخواست حامی به پروفایل بازیکن تبدیل نمی‌شود؛ فقط درخواست بازیکنان بزرگ‌سالان، جوانان و نوجوانان قابل تبدیل است."},400);
    const duplicate=await env.DB.prepare("SELECT id FROM players WHERE lower(trim(name))=lower(trim(?)) AND category=? LIMIT 1").bind(application.name,application.category).first();
    if(duplicate)return json({error:"بازیکنی با همین نام و کتگوری قبلاً ثبت شده است. برای جلوگیری از پروفایل تکراری، ابتدا پروفایل موجود را بررسی کنید."},409);
    const playerId=crypto.randomUUID();
    const insert=env.DB.prepare("INSERT INTO players (id,name,name_en,category,position,position_en,status,national_team_verified,created_at,updated_at,card_number,card_issued_at,card_expires_at) SELECT ?,name,'',category,position,'','current',0,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,(SELECT COALESCE(MAX(card_number),0)+1 FROM players),date('now'),date('now','+1 year') FROM membership_applications WHERE id=? AND status='approved' AND player_id IS NULL AND category IN ('senior','youth','junior') AND NOT EXISTS(SELECT 1 FROM players existing WHERE lower(trim(existing.name))=lower(trim(membership_applications.name)) AND existing.category=membership_applications.category)").bind(playerId,id);
    const link=env.DB.prepare("UPDATE membership_applications SET player_id=?,status='joined' WHERE id=? AND status='approved' AND player_id IS NULL AND EXISTS(SELECT 1 FROM players WHERE id=?)").bind(playerId,id,playerId);
    await env.DB.batch([insert,link]);
    const linked=await env.DB.prepare("SELECT player_id,status FROM membership_applications WHERE id=?").bind(id).first();
    if(!linked || linked.player_id!==playerId || linked.status!=="joined")return json({error:"تبدیل انجام نشد؛ درخواست یا وضعیت آن تغییر کرده است. فهرست را تازه‌سازی کنید."},409);
    await writeAudit(request,env,"create","player",playerId,"درخواست عضویت به پروفایل بازیکن تبدیل شد: "+application.name);
    return json({ok:true,id:playerId});
   }
   if(url.pathname.startsWith("/api/admin/membership-applications/") && request.method==="PATCH"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    let d;try{d=await request.json();}catch{return json({error:"معلومات نامعتبر است."},400);}
    if(!["pending","approved","rejected"].includes(d.status))return json({error:"برای پیوستن رسمی، درخواست تأییدشده را با دکمه «تبدیل به بازیکن» به پروفایل تبدیل کنید."},400);
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const result=await env.DB.prepare("UPDATE membership_applications SET status=? WHERE id=? AND player_id IS NULL AND status!='joined'").bind(d.status,id).run();
    await writeAudit(request,env,"update","membership_application",id,"وضعیت درخواست عضویت تغییر کرد: "+d.status);
    return (result.meta?.changes||0)>0?json({ok:true,changes:result.meta.changes}):json({error:"درخواست پیدا نشد یا قبلاً به بازیکن تبدیل شده است."},409);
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
      await env.DB.prepare("INSERT INTO players (id,name,name_en,category,position,position_en,jersey_number,dob,height,basketball_start,basketball_start_place,basketball_start_place_en,joining_year,status,national_team_verified,national_team_details,national_team_details_en,national_team_selection_year,national_team_selection_category,national_team_selection_category_en,national_team_matches,national_team_matches_en,international_travel,international_travel_en,tournament_titles,tournament_titles_en,previous_clubs,previous_clubs_en,awards,awards_en,bio,bio_en,photo_url,card_number,card_issued_at,card_expires_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,(SELECT COALESCE(MAX(card_number),0)+1 FROM players),date('now'),date('now','+1 year'))").bind(id,...vals).run();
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
    if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"مدیریت سطل زباله فقط برای مدیر اصلی مجاز است."},403);
    await ensureTrashTable(env);
    const {results=[]}=await env.DB.prepare("SELECT id,entity_type,entity_id,title,deleted_by_email,deleted_at FROM admin_trash ORDER BY deleted_at DESC LIMIT 500").all();
    return json(results);
   }
   if(url.pathname.startsWith("/api/admin/trash/") && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await sessionUser(request,env);
    if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"بازیابی فقط برای مدیر اصلی مجاز است."},403);
    await ensureTrashTable(env);
    const trashId=decodeURIComponent(url.pathname.split("/").pop());
    const item=await env.DB.prepare("SELECT * FROM admin_trash WHERE id=?").bind(trashId).first();
    if(!item)return json({error:"مورد در سطل زباله پیدا نشد."},404);
    const tables={player:"players",announcement:"tournament_announcements",club_content:"club_content"};
    const table=tables[item.entity_type];if(!table)return json({error:"نوع اطلاعات قابل بازیابی نیست."},400);
    let record;try{record=JSON.parse(item.record_json);}catch{return json({error:"اطلاعات پشتیبان این مورد خراب است."},500);}
    const allowedColumns={
     players:["id","name","category","position","jersey_number","dob","height","basketball_start","joining_year","status","national_team_verified","national_team_details","previous_clubs","awards","bio","photo_url","created_at","updated_at","name_en","position_en","national_team_details_en","previous_clubs_en","awards_en","bio_en","basketball_start_place","basketball_start_place_en","national_team_selection_year","national_team_selection_category","national_team_selection_category_en","national_team_matches","national_team_matches_en","international_travel","international_travel_en","tournament_titles","tournament_titles_en","card_number","card_issued_at","card_expires_at"],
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
    if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"حذف همیشگی فقط برای مدیر اصلی مجاز است."},403);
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
    if(!user||user.totp_enabled!==1||user.role!=="owner")return json({error:"مشاهده تاریخچه فقط برای مدیر اصلی مجاز است."},403);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS admin_activity_log (id TEXT PRIMARY KEY, user_id TEXT, user_email TEXT NOT NULL, user_role TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, summary TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    const {results=[]}=await env.DB.prepare("SELECT id,user_email,user_role,action,entity_type,entity_id,summary,created_at FROM admin_activity_log ORDER BY created_at DESC LIMIT 500").all();
    return json(results);
   }

   if(url.pathname==="/api/admin/backup" && request.method==="GET"){
    const user=await sessionUser(request,env);
    if(!user||user.totp_enabled!==1||user.role!=="owner") return json({error:"دانلود نسخه پشتیبان فقط برای مدیر اصلی با تأیید دومرحله‌ای فعال است."},403);
    try {
     const {results:listed=[]}=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
     const excluded=new Set(["admin_users","admin_sessions","admin_login_attempts","admin_login_challenges","admin_totp_recovery_codes"]);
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

   if(url.pathname==="/api/analytics/view" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const allowedSections=new Set(["home","about","values","teams","academy","players","national-players","matches","standings","club-news","records","staff","gallery","history","faq","contact","player-profile"]);
    try{const d=await request.json(),section=String(d.section||"").trim();if(!allowedSections.has(section))return json({ok:true,ignored:true});await ensureAnalyticsSchema(env);await env.DB.prepare("INSERT INTO site_analytics_daily(day,section,views) VALUES(date('now'),?,1) ON CONFLICT(day,section) DO UPDATE SET views=views+1").bind(section).run();await env.DB.prepare("DELETE FROM site_analytics_daily WHERE day<date('now','-400 days')").run();return json({ok:true});}catch{return json({error:"ثبت آمار بازدید انجام نشد."},500);}
   }
   if(url.pathname==="/api/admin/dashboard" && request.method==="GET"){
    if(!(await authorized(request,env))) return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS contact_messages (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'unread',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
     await ensureMembershipSchema(env);
    await ensureAcademySchema(env);
    await ensureAnalyticsSchema(env);
    const [players,announcements,coaches,referees,teams,matches,achievements,news,gallery,staff,history,unreadMessages,pendingMemberships,academyPrograms,pendingAcademyApplications,visitorViews30d,popularSections]=await Promise.all([
     env.DB.prepare("SELECT COUNT(*) AS n FROM players").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM tournament_announcements").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='coach'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='referee'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='team'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='match'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='achievement'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='news'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='gallery'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='staff'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM club_content WHERE type='history'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE status='unread'").first(),
      env.DB.prepare("SELECT COUNT(*) AS n FROM membership_applications WHERE status='pending'").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM academy_programs").first(),
     env.DB.prepare("SELECT COUNT(*) AS n FROM academy_applications WHERE status='pending'").first(),
     env.DB.prepare("SELECT COALESCE(SUM(views),0) AS n FROM site_analytics_daily WHERE day>=date('now','-29 days')").first(),
     env.DB.prepare("SELECT section,SUM(views) AS views FROM site_analytics_daily WHERE day>=date('now','-29 days') GROUP BY section ORDER BY views DESC LIMIT 5").all()
    ]);
    return json({players:players?.n||0,announcements:announcements?.n||0,coaches:coaches?.n||0,referees:referees?.n||0,teams:teams?.n||0,matches:matches?.n||0,achievements:achievements?.n||0,news:news?.n||0,gallery:gallery?.n||0,staff:staff?.n||0,history:history?.n||0,unreadMessages:unreadMessages?.n||0,pendingMemberships:pendingMemberships?.n||0,academyPrograms:academyPrograms?.n||0,pendingAcademyApplications:pendingAcademyApplications?.n||0,visitorViews30d:visitorViews30d?.n||0,popularSections:popularSections?.results||[]});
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

   if(url.pathname==="/api/academy/programs" && request.method==="GET"){
    await ensureAcademySchema(env);
    const {results=[]}=await env.DB.prepare("SELECT id,title_fa,title_en,age_group_fa,age_group_en,description_fa,description_en,schedule_fa,schedule_en,venue_fa,venue_en FROM academy_programs WHERE status='published' ORDER BY created_at DESC").all();
    return json(results);
   }
   if(url.pathname==="/api/academy/applications" && request.method==="POST"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    try{
     await ensureAcademySchema(env);
     const d=await request.json();if(d.website)return json({ok:true});
     const name=String(d.name||"").trim().slice(0,120),phone=String(d.phone||"").trim().slice(0,40),email=String(d.email||"").trim().slice(0,160),age=String(d.age||"").trim().slice(0,3),message=String(d.message||"").trim().slice(0,1200),programId=String(d.programId||"").trim().slice(0,80);
     if(name.length<3||phone.length<7)return json({error:"نام و شماره تماس معتبر الزامی است."},400);
     if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))return json({error:"ایمیل معتبر نیست."},400);
     if(age&&(!/^\d{1,2}$/.test(age)||Number(age)<6||Number(age)>99))return json({error:"سن باید بین ۶ تا ۹۹ باشد."},400);
     if(!d.consent)return json({error:"برای ارسال درخواست، موافقت با بررسی معلومات الزامی است."},400);
     if(programId){const program=await env.DB.prepare("SELECT id FROM academy_programs WHERE id=? AND status='published'").bind(programId).first();if(!program)return json({error:"برنامه انتخاب‌شده در دسترس نیست."},400);}
     const recent=await env.DB.prepare("SELECT COUNT(*) AS n FROM academy_applications WHERE created_at>=datetime('now','-10 minutes') AND phone=?").bind(phone).first();
     if((recent?.n||0)>=2)return json({error:"درخواست شما قبلاً ثبت شده است؛ لطفاً بعداً تلاش کنید."},429);
     await env.DB.prepare("INSERT INTO academy_applications(id,program_id,name,phone,email,age,message) VALUES(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),programId||null,name,phone,email,age,message).run();
     return json({ok:true});
    }catch(error){return json({error:"ثبت درخواست آکادمی انجام نشد. لطفاً بعداً تلاش کنید."},500);}
   }
   if(url.pathname==="/api/admin/academy/programs" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureAcademySchema(env);
    const {results=[]}=await env.DB.prepare("SELECT * FROM academy_programs ORDER BY created_at DESC").all();return json(results);
   }
   if(url.pathname==="/api/admin/academy/programs" && ["POST","PUT"].includes(request.method)){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await authorized(request,env);if(!user)return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureAcademySchema(env);
    let d;try{d=await request.json();}catch{return json({error:"معلومات ارسالی معتبر نیست."},400);}
    const required=["titleFa","titleEn","ageGroupFa","ageGroupEn"];
    if(required.some(k=>!String(d[k]||"").trim()))return json({error:"عنوان و گروه سنی برنامه باید به دری و انگلیسی تکمیل شود."},400);
    if(!["draft","published","archived"].includes(d.status))return json({error:"وضعیت برنامه معتبر نیست."},400);
    const id=request.method==="POST"?crypto.randomUUID():String(d.id||"").trim();
    if(!id)return json({error:"شناسه برنامه معتبر نیست."},400);
    const values=[clean(d.titleFa),clean(d.titleEn),clean(d.ageGroupFa),clean(d.ageGroupEn),clean(d.descriptionFa),clean(d.descriptionEn),clean(d.scheduleFa),clean(d.scheduleEn),clean(d.venueFa),clean(d.venueEn),clean(d.status)];
    if(request.method==="POST")await env.DB.prepare("INSERT INTO academy_programs(id,title_fa,title_en,age_group_fa,age_group_en,description_fa,description_en,schedule_fa,schedule_en,venue_fa,venue_en,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...values).run();
    else {const result=await env.DB.prepare("UPDATE academy_programs SET title_fa=?,title_en=?,age_group_fa=?,age_group_en=?,description_fa=?,description_en=?,schedule_fa=?,schedule_en=?,venue_fa=?,venue_en=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...values,id).run();if(!(result.meta?.changes||0))return json({error:"برنامه پیدا نشد."},404);}
    await writeAudit(request,env,request.method==="POST"?"create":"update","academy_program",id,"برنامه آکادمی ذخیره شد: "+clean(d.titleFa));
    return json({ok:true,id});
   }
   if(url.pathname.startsWith("/api/admin/academy/programs/") && request.method==="DELETE"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await authorized(request,env);if(!user)return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureAcademySchema(env);const id=decodeURIComponent(url.pathname.split("/").pop());
    const result=await env.DB.prepare("DELETE FROM academy_programs WHERE id=?").bind(id).run();
    if(!(result.meta?.changes||0))return json({error:"برنامه پیدا نشد."},404);
    await writeAudit(request,env,"delete","academy_program",id,"برنامه آکادمی حذف شد.");
    return json({ok:true});
   }
   if(url.pathname==="/api/admin/academy/applications" && request.method==="GET"){
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureAcademySchema(env);
    const {results=[]}=await env.DB.prepare("SELECT a.id,a.program_id,a.name,a.phone,a.email,a.age,a.message,a.status,a.created_at,p.title_fa AS program_title_fa,p.title_en AS program_title_en FROM academy_applications a LEFT JOIN academy_programs p ON p.id=a.program_id ORDER BY CASE a.status WHEN 'pending' THEN 0 WHEN 'contacted' THEN 1 ELSE 2 END,a.created_at DESC LIMIT 500").all();return json(results);
   }
   if(url.pathname.startsWith("/api/admin/academy/applications/") && request.method==="PATCH"){
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    const user=await authorized(request,env);if(!user)return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    await ensureAcademySchema(env);let d;try{d=await request.json();}catch{return json({error:"معلومات نامعتبر است."},400);}
    if(!["pending","contacted","accepted","rejected"].includes(d.status))return json({error:"وضعیت درخواست معتبر نیست."},400);
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const result=await env.DB.prepare("UPDATE academy_applications SET status=? WHERE id=?").bind(d.status,id).run();
    if(!(result.meta?.changes||0))return json({error:"درخواست پیدا نشد."},404);
    await writeAudit(request,env,"update","academy_application",id,"وضعیت درخواست آکادمی تغییر کرد: "+d.status);return json({ok:true});
   }

   if(url.pathname==="/api/player-stats" && request.method==="GET"){
    const seasonFilter=String(url.searchParams.get("season")||"all").trim().slice(0,4);
    const [matches,roster]=await Promise.all([
     env.DB.prepare("SELECT id,title,title_en,subtitle,subtitle_en,venue,venue_en,event_date,extra FROM club_content WHERE type='match' AND status='published' ORDER BY event_date DESC,created_at DESC").all(),
     env.DB.prepare("SELECT id,name,name_en,category,photo_url,jersey_number FROM players WHERE status IN ('current','former')").all()
    ]);
    const normalizeName=value=>String(value||"").trim().normalize("NFKC").replace(/\s+/g," ").toLocaleLowerCase();
    const rosterByName=new Map();
    for(const player of (roster.results||[])){
     for(const name of [player.name,player.name_en]){const key=normalizeName(name);if(key&&!rosterByName.has(key))rosterByName.set(key,player);}
    }
    const totals=new Map(),seasons=new Set(),seasonMatchCounts={};
    for(const match of (matches.results||[])){
     let details;try{details=JSON.parse(match.extra||"{}");}catch{continue;}
     if(!details||details.kind!=="aria_match_v1"||!Array.isArray(details.players))continue;
     const year=String(match.event_date||"").slice(0,4);
     const season=/^\d{4}$/.test(year)?year:"unknown";
     seasons.add(season);
     seasonMatchCounts[season]=(seasonMatchCounts[season]||0)+1;
     if(seasonFilter!=="all"&&season!==seasonFilter)continue;
     const seen=new Set();
     for(const line of details.players){
      const name=String(line?.name||"").trim();if(!name)continue;
      const normalized=normalizeName(name);if(!normalized||seen.has(normalized))continue;seen.add(normalized);
      const player=rosterByName.get(normalized),key=(player?.id||normalized)+"|"+season;
      if(!totals.has(key))totals.set(key,{playerId:player?.id||null,name:player?.name||name,nameEn:player?.name_en||"",category:player?.category||"",photo:player?.photo_url||"",jerseyNumber:player?.jersey_number||line.number||"",season,games:0,points:0,rebounds:0,assists:0,steals:0,blocks:0,statGames:{},gameLog:[]});
      const row=totals.get(key);row.games++;
      if(row.gameLog.length<15)row.gameLog.push({matchId:match.id,date:match.event_date||"",titleFa:match.title||"",titleEn:match.title_en||"",opponentFa:match.subtitle||"",opponentEn:match.subtitle_en||"",venueFa:match.venue||"",venueEn:match.venue_en||"",competitionFa:details.tournamentFa||"",competitionEn:details.tournamentEn||"",stageFa:details.stageFa||"",stageEn:details.stageEn||"",scoreAria:details.scoreAria??null,scoreOpponent:details.scoreOpponent??null,points:line.points??null,rebounds:line.rebounds??null,assists:line.assists??null,steals:line.steals??null,blocks:line.blocks??null});
      for(const field of ["points","rebounds","assists","steals","blocks"]){const raw=line[field];if(raw==null||String(raw).trim()==="")continue;const value=Number(raw);if(Number.isFinite(value)&&value>=0){row[field]+=value;row.statGames[field]=(row.statGames[field]||0)+1;}}
     }
    }
    const rows=[...totals.values()].map(row=>({...row,points:row.statGames.points===row.games?row.points:null,rebounds:row.statGames.rebounds===row.games?row.rebounds:null,assists:row.statGames.assists===row.games?row.assists:null,steals:row.statGames.steals===row.games?row.steals:null,blocks:row.statGames.blocks===row.games?row.blocks:null,pointsPerGame:row.statGames.points===row.games?Number((row.points/row.games).toFixed(1)):null,reboundsPerGame:row.statGames.rebounds===row.games?Number((row.rebounds/row.games).toFixed(1)):null,assistsPerGame:row.statGames.assists===row.games?Number((row.assists/row.games).toFixed(1)):null}));
    rows.sort((a,b)=>b.points-a.points||b.rebounds-a.rebounds||a.name.localeCompare(b.name));
    return json({season:seasonFilter,seasons:[...seasons].sort((a,b)=>b.localeCompare(a)),players:rows,matches:seasonFilter==="all"?Object.values(seasonMatchCounts).reduce((a,b)=>a+b,0):(seasonMatchCounts[seasonFilter]||0),seasonMatchCounts});
   }

   if(url.pathname==="/api/club-content" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM club_content WHERE status='published' ORDER BY event_date DESC, created_at DESC").all();
    return json(results.map(toClubContent));
   }
   if(url.pathname==="/api/search" && request.method==="GET") {
    const query=String(url.searchParams.get("q")||"").trim().replace(/[\\%_]/g," ").slice(0,80);
    if(query.length<2)return json({query,results:[]});
    const pattern="%"+query+"%";
    const [players,content,announcements]=await Promise.all([
     env.DB.prepare("SELECT id,name,name_en,category,position,position_en FROM players WHERE status IN ('current','former') AND (name LIKE ? OR name_en LIKE ? OR position LIKE ? OR position_en LIKE ? OR bio LIKE ? OR bio_en LIKE ?) ORDER BY name LIMIT 8").bind(pattern,pattern,pattern,pattern,pattern,pattern).all(),
     env.DB.prepare("SELECT id,type,title,title_en,subtitle,subtitle_en,body,body_en,extra,extra_en,event_date FROM club_content WHERE status='published' AND (title LIKE ? OR title_en LIKE ? OR subtitle LIKE ? OR subtitle_en LIKE ? OR body LIKE ? OR body_en LIKE ? OR extra LIKE ? OR extra_en LIKE ?) ORDER BY event_date DESC,created_at DESC LIMIT 10").bind(pattern,pattern,pattern,pattern,pattern,pattern,pattern,pattern).all(),
     env.DB.prepare("SELECT id,title,title_en,round_name,round_name_en,description,description_en,event_date FROM tournament_announcements WHERE status='published' AND (title LIKE ? OR title_en LIKE ? OR round_name LIKE ? OR round_name_en LIKE ? OR description LIKE ? OR description_en LIKE ?) ORDER BY event_date DESC LIMIT 5").bind(pattern,pattern,pattern,pattern,pattern,pattern).all()
    ]);
    const anchors={history:"#history",staff:"#staff",coach:"#staff",referee:"#staff",team:"#teams",match:"#matches",announcement:"#matches",achievement:"#records",news:"#club-news",gallery:"#gallery",sponsor:"#sponsors"};
    const results=[
     ...(players.results||[]).map(r=>({kind:"player",title:r.name||"",titleEn:r.name_en||"",detail:r.position||r.position_en||"",href:"#players",category:r.category})),
     ...(content.results||[]).map(r=>({kind:r.type,title:r.title||"",titleEn:r.title_en||"",detail:r.subtitle||r.body||"",href:anchors[r.type]||"#home",date:r.event_date||""})),
     ...(announcements.results||[]).map(r=>({kind:"announcement",title:r.title||"",titleEn:r.title_en||"",detail:r.round_name||r.description||"",href:"#matches",date:r.event_date||""}))
    ].slice(0,20);
    return json({query,results});
   }

   if(url.pathname==="/api/admin/competitions/status" && request.method==="POST") {
    if(!sameOrigin(request))return json({error:"درخواست نامعتبر است."},403);
    if(!(await authorized(request,env)))return json({error:"ابتدا وارد پنل مدیریت شوید."},401);
    let d;try{d=await request.json();}catch{return json({error:"معلومات ارسالی معتبر نیست."},400);}
    const tournamentFa=clean(d.tournamentFa),season=String(d.season||"").trim(),status=String(d.status||"");
    if(!tournamentFa||tournamentFa.length>180||!(/^\d{4}$/.test(season)||season==="unspecified")||!["active","completed"].includes(status))return json({error:"نام رقابت، فصل یا وضعیت معتبر نیست."},400);
    const {results=[]}=await env.DB.prepare("SELECT id,event_date,extra FROM club_content WHERE type='match'").all();
    const norm=value=>String(value||"").normalize("NFKC").replace(/\s+/g," ").trim().toLocaleLowerCase();
    const updates=[];
    for(const row of results){
     let details;try{details=JSON.parse(row.extra||"{}");}catch{continue;}
     if(!details||details.kind!=="aria_match_v1"||norm(details.tournamentFa)!==norm(tournamentFa)||(String(row.event_date||"").slice(0,4)||"unspecified")!==season)continue;
     details.competitionStatus=status;
     updates.push(env.DB.prepare("UPDATE club_content SET extra=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(JSON.stringify(details),row.id));
    }
    for(let i=0;i<updates.length;i+=50)await env.DB.batch(updates.slice(i,i+50));
    await writeAudit(request,env,"update","competition",tournamentFa+"|"+season,(status==="completed"?"دوره مسابقات تکمیل شد: ":"دوره مسابقات فعال شد: ")+tournamentFa+" "+season);
    return json({ok:true,updated:updates.length,status});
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
     if(match.matchStatus!=null&&!["scheduled","live","completed"].includes(match.matchStatus))return json({error:"وضعیت مسابقه معتبر نیست."},400);
     const ariaScore=match.scoreAria==null?"":String(match.scoreAria).trim(),opponentScore=match.scoreOpponent==null?"":String(match.scoreOpponent).trim();
     if((ariaScore==="")!==(opponentScore===""))return json({error:"امتیاز هر دو تیم باید هم‌زمان ثبت شود."},400);
     if(ariaScore!==""&&(!Number.isInteger(Number(ariaScore))||!Number.isInteger(Number(opponentScore))||Number(ariaScore)<0||Number(opponentScore)<0||Number(ariaScore)>300||Number(opponentScore)>300))return json({error:"امتیاز هر تیم باید عدد صحیح بین صفر تا ۳۰۰ باشد."},400);
     if(match.opponentLogoUrl&&!trustedProntoFileUrl(match.opponentLogoUrl))return json({error:"لوگوی تیم حریف باید از فضای ذخیره‌سازی معتبر کلپ باشد."},400);
     const mvpNumber=match.mvpNumber==null?"":String(match.mvpNumber).trim();
     if(mvpNumber!==""&&(!Number.isInteger(Number(mvpNumber))||Number(mvpNumber)<0||Number(mvpNumber)>99))return json({error:"شماره پیراهن بهترین بازیکن باید عدد صحیح بین صفر تا ۹۹ باشد."},400);
     if(match.players!=null&&!Array.isArray(match.players))return json({error:"فهرست آمار بازیکنان معتبر نیست."},400);
     if(match.quarterScores!=null&&!Array.isArray(match.quarterScores))return json({error:"نتیجه کوارترها معتبر نیست."},400);
     if(Array.isArray(match.quarterScores)){
      if(match.quarterScores.length>5)return json({error:"حداکثر پنج کوارتر قابل ثبت است."},400);
      for(const quarter of match.quarterScores){
       const aria=String(quarter?.aria??"").trim(),opponent=String(quarter?.opponent??"").trim();
       if((aria==="")!==(opponent===""))return json({error:"امتیاز آریا و حریف در هر کوارتر باید هر دو وارد شود."},400);
       if(aria!==""&&(!Number.isInteger(Number(aria))||!Number.isInteger(Number(opponent))||Number(aria)<0||Number(opponent)<0||Number(aria)>100||Number(opponent)>100))return json({error:"امتیاز هر کوارتر باید عدد صحیح بین صفر تا ۱۰۰ باشد."},400);
      }
     }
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
   const html=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>کارت هویت بازیکن | آریا</title><style>*{box-sizing:border-box}
:root{--navy:#06162c;--navy2:#0b2544;--navy3:#153b61;--gold:#d9b568;--gold2:#f6e5b8;--ink:#10213a}
body{margin:0;padding:34px 22px;background:radial-gradient(ellipse at 50% -15%,#ffffff 0,#e9eef5 43%,#dce4ed 100%);font-family:Tahoma,Arial,sans-serif;color:var(--ink)}
.wrap{max-width:1160px;margin:auto}.tools{display:flex;justify-content:center;margin:0 0 28px}
.btn{border:1px solid #e7c982;border-radius:999px;padding:14px 30px;background:linear-gradient(135deg,#17395d,#06162c);color:#fff;font-weight:900;cursor:pointer;box-shadow:0 12px 28px #071a3340}
.preview{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;align-items:start}
.card{position:relative;isolation:isolate;overflow:hidden;width:100%;aspect-ratio:1.585;border:1px solid #d8b46b;border-radius:25px;padding:5.1%;color:#fff;background:linear-gradient(122deg,#06162c 0%,#0b2544 56%,#17436a 100%);box-shadow:0 24px 60px #071a3330}
.card:before{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(115deg,transparent 0 48%,#ffffff06 48.2% 48.8%,transparent 49%),radial-gradient(circle at 92% 8%,#d9b56820,transparent 32%)}
.card:after{content:"";position:absolute;z-index:-1;width:62%;height:150%;right:-32%;top:-82%;border:1px solid #d9b56865;border-radius:50%;box-shadow:0 0 0 13px #d9b5680b,0 0 0 28px #d9b56808,0 0 0 44px #d9b56805}
.head{display:flex;align-items:center;gap:14px;min-height:20%;padding-bottom:3%;border-bottom:1px solid #d9b56870;position:relative}
.head:after{content:"";position:absolute;bottom:-2px;right:0;width:24%;height:3px;background:linear-gradient(90deg,transparent,var(--gold));border-radius:9px}
.logo{width:58px;height:58px;object-fit:contain;border-radius:50%;background:#fff;padding:4px;border:2px solid var(--gold);flex:none;box-shadow:0 5px 18px #0005}
.brand{flex:1;min-width:0}.brand strong{display:block;color:var(--gold2);font-size:clamp(13px,1.7vw,20px);font-weight:900}.brand small{display:block;color:#c4d2e1;font-size:clamp(8px,1vw,11px);margin-top:5px;letter-spacing:1.1px}
.front-main{display:flex;gap:5%;align-items:stretch;padding-top:3%;height:50%;position:relative}
.portrait{width:32%;height:100%;object-fit:cover;border:3px solid var(--gold);border-radius:17px;background:#dce2ea;box-shadow:0 10px 28px #0007}
.front-info{flex:1;min-width:0;color:#fff!important;text-align:right;direction:rtl;font-family:Tahoma,Arial,sans-serif;position:relative;z-index:2;background:linear-gradient(145deg,#ffffff12,#ffffff06);padding:2.8%;border-radius:16px;border:1px solid #d9b56870;border-right:4px solid var(--gold);box-shadow:inset 0 1px #ffffff12,0 10px 26px #0002;display:flex;flex-direction:column;justify-content:space-evenly}
.front-info *{color:#fff!important;visibility:visible!important;opacity:1!important}
.front-info .name-label{font-size:clamp(8px,1vw,11px);font-weight:800;color:var(--gold2)!important;margin:0 0 1%}
.front-info h1{font-size:clamp(17px,2.35vw,28px);line-height:1.35;margin:0 0 2%;overflow-wrap:anywhere;font-weight:900;color:#fff!important;text-shadow:0 2px 10px #0005}
.front-info .field{margin:1% 0;font-size:clamp(8px,1.08vw,13px);line-height:1.45;color:#e7edf5!important}
.front-info .field b{font-weight:900;color:var(--gold2)!important}
.foot{position:absolute;bottom:3.2%;left:6%;right:6%;display:flex;justify-content:space-between;align-items:center;color:#c7d5e4;font-size:clamp(7px,.9vw,10px);gap:8px;z-index:3}
.serial{font-weight:900;color:var(--gold2);direction:ltr;white-space:nowrap;letter-spacing:.5px;border:1px solid #d9b56870;border-radius:999px;padding:3px 7px;background:#ffffff0b}
.back{direction:ltr;text-align:left;background:linear-gradient(125deg,#06162c,#0c294a 58%,#173b5f)}
.back:before{background:radial-gradient(circle at 5% 100%,#d9b5681c,transparent 35%),linear-gradient(115deg,transparent 0 48%,#ffffff06 48.2% 48.8%,transparent 49%)}
.back:after{right:-22%;top:-115%;width:85%;height:190%;border-color:#d9b56865}
.back .head{direction:ltr}.back .brand strong{letter-spacing:1.3px}
.back-content{display:flex;align-items:center;gap:5%;padding-top:2.5%;height:50%;position:relative}
.back-fields{flex:1;min-width:0}.back-fields h2{color:var(--gold2);font-size:clamp(13px,1.8vw,20px);letter-spacing:1.8px;margin:0 0 2.5%;font-weight:900}
.en-field{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #ffffff25;padding:1.25% 0;font-size:clamp(8px,1.05vw,12px);line-height:1.3;min-height:0}
.en-field span{color:#b8c8da}.en-field strong{text-align:right;color:#fff;overflow-wrap:anywhere}
.qr{width:27%;aspect-ratio:1;object-fit:contain;background:#fff;padding:8px;border:2px solid var(--gold);border-radius:14px;flex:none;box-shadow:0 10px 28px #0005}
.validity{position:absolute;left:6%;right:6%;bottom:3.2%;display:flex;justify-content:space-between;align-items:center;gap:8px;color:#cbd8e6;font-size:clamp(7px,.9vw,10px);border-top:1px solid #d9b56865;padding-top:1.2%;z-index:3;line-height:1.2}
.validity strong{color:var(--gold2)}.error{text-align:center;color:#a12;padding:35px}.hidden{display:none!important}.hint{text-align:center;color:#66758a;font-size:12px;margin:20px auto}
@media(max-width:760px){body{padding:18px 10px}.preview{grid-template-columns:1fr;max-width:590px;margin:auto;gap:18px}.card{border-radius:20px}.brand strong{font-size:15px}.brand small{font-size:9px}.front-info h1{font-size:clamp(16px,4vw,22px)}.front-info .field,.en-field{font-size:clamp(8px,2.2vw,11px)}.foot,.validity{font-size:9px}}
@media(max-width:390px){.head{gap:8px}.logo{width:44px;height:44px}.front-info{padding:3.2%}.front-info h1{font-size:15px}.front-info .field{font-size:8px}.portrait{width:30%}}
@page{size:85.6mm 54mm;margin:0}
@media print{*,*::before,*::after{box-sizing:border-box!important}html,body{width:85.6mm!important;min-width:85.6mm!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;background:#06162c!important;overflow:visible!important}.wrap{display:block!important;width:85.6mm!important;height:auto!important;margin:0!important;padding:0!important}.preview{display:block!important;width:85.6mm!important;height:auto!important;margin:0!important;padding:0!important;gap:0!important}.tools,.hint{display:none!important}.card{display:block!important;position:relative!important;width:85.6mm!important;min-width:85.6mm!important;max-width:85.6mm!important;height:54mm!important;min-height:54mm!important;max-height:54mm!important;margin:0!important;padding:3mm!important;aspect-ratio:auto!important;border:1px solid #d8b46b!important;border-radius:0!important;box-shadow:none!important;overflow:hidden!important;background:#06162c!important;break-inside:avoid!important;page-break-inside:avoid!important;break-after:auto!important;page-break-after:auto!important;print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}.card+.card{break-before:page!important;page-break-before:always!important}.card:before,.card:after{display:none!important;content:none!important}.head{height:11mm!important;min-height:11mm!important;padding:0 0 1.5mm!important;gap:3mm!important;display:flex!important;align-items:center!important}.logo{width:9mm!important;height:9mm!important;flex:none!important}.brand strong{font-size:11pt!important;line-height:1.15!important}.brand small{font-size:6.5pt!important;margin-top:1mm!important}.front-main{display:grid!important;grid-template-columns:23mm minmax(0,1fr)!important;direction:ltr!important;gap:2.5mm!important;align-items:stretch!important;height:31mm!important;padding-top:1.5mm!important;margin:0!important}.portrait{display:block!important;width:23mm!important;height:29mm!important;max-width:none!important;object-fit:cover!important;border-radius:2mm!important}.front-info{display:block!important;min-width:0!important;width:auto!important;height:29mm!important;overflow:hidden!important;padding:1.5mm 2mm!important;border-radius:2mm!important;border-right:1mm solid #d9b568!important;background:#102b49!important;box-shadow:none!important;text-align:right!important;direction:rtl!important;font-family:Tahoma,Arial,sans-serif!important;line-height:1.2!important}.front-info *{position:static!important;float:none!important;transform:none!important;white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important;line-height:1.2!important}.front-info .name-label{display:block!important;font-size:7pt!important;margin:0 0 1mm!important}.front-info h1{display:block!important;font-size:12pt!important;font-weight:900!important;line-height:1.25!important;margin:0 0 1.2mm!important;max-height:7mm!important;overflow:hidden!important}.front-info .field{display:block!important;font-size:7.2pt!important;line-height:1.25!important;margin:0 0 1mm!important;padding:0!important}.front-info .field b{font-size:7.2pt!important}.foot{position:absolute!important;bottom:1.8mm!important;left:3mm!important;right:3mm!important;display:flex!important;align-items:center!important;justify-content:space-between!important;font-size:6.5pt!important;line-height:1.1!important;gap:1mm!important}.serial{font-size:6.5pt!important;padding:1mm 1.5mm!important}.back .head{height:11mm!important}.back-content{height:31mm!important}.back-fields h2{font-size:10pt!important}.en-field{font-size:7pt!important}.qr{width:22mm!important}.validity{bottom:1.8mm!important;font-size:6.5pt!important}.front-info,.front-info *{print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}.foot,.validity{z-index:5!important}}</style></head><body><main class="wrap"><div class="tools"><button class="btn" onclick="window.print()">دانلود کارت به شکل PDF / Download PDF</button><button class="btn" onclick="window.print()">چاپ دوطرفه کارت / Print both sides</button></div><section class="preview">
   <article id="front" class="card hidden"><header class="head"><img id="logoFa" class="logo" alt="لوگوی آریا"><div class="brand"><strong>کلپ بسکتبال آریا</strong><small>کارت هویت بازیکن</small></div></header><div class="front-main"><img id="photo" class="portrait" alt="عکس بازیکن"><div class="front-info" dir="rtl" lang="fa"><div class="field name-label">نام و تخلص:</div><h1 id="nameFa" dir="rtl"></h1><div class="field"><b>نام کلپ:</b> کلپ بسکتبال آریا</div><div class="field"><b>فدراسیون مربوطه:</b> هرات</div><div class="field"><b>موقف بازیکن:</b> <span id="roleFa"></span></div></div></div><footer class="foot"><span>هرات، افغانستان</span><span class="serial" id="serialFa"></span><span>ختم اعتبار: <b id="expiryFa"></b></span></footer></article>
   <article id="back" class="card back hidden"><header class="head"><img id="logoEn" class="logo" alt="Aria logo"><div class="brand"><strong>ARIA BASKETBALL CLUB</strong><small>OFFICIAL PLAYER IDENTIFICATION CARD</small></div></header><div class="back-content"><div class="back-fields"><h2>PLAYER DETAILS</h2><div class="en-field"><span>Full name</span><strong id="nameEn"></strong></div><div class="en-field"><span>Club</span><strong>Aria Basketball Club</strong></div><div class="en-field"><span>Federation</span><strong>Herat</strong></div><div class="en-field"><span>Position / Role</span><strong id="roleEn"></strong></div><div class="en-field"><span>Card number</span><strong id="serialEn"></strong></div></div><img id="qr" class="qr" alt="Scan to verify player profile"></div><footer class="validity"><span>Issue date: <strong id="issuedEn"></strong></span><span>Expiry date: <strong id="expiryEn"></strong></span><span id="validStatus"></span></footer></article></section><p class="hint" id="hint">صفحه اول روی کارت به دری و صفحه دوم پشت کارت به انگلیسی است. برای چاپ فیزیکی، اندازه واقعی (100%) و چاپ پشت‌ورو را انتخاب کنید؛ در آیفون از Share → Print و سپس ذخیره PDF در Files استفاده کنید.</p><p id="error" class="error hidden">مشخصات بازیکن پیدا نشد.</p></main><script>
   const playerId=${JSON.stringify(playerId)};const $=id=>document.getElementById(id);const put=(id,v)=>$(id).textContent=v||"—";
   function fmt(v){if(!v)return "—";const d=new Date(v+"T00:00:00Z");return Number.isNaN(d.getTime())?v:new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"}).format(d)}
   function roleFa(p){return p.positionFa||({senior:"بازیکن بزرگ‌سالان",youth:"بازیکن جوانان",junior:"بازیکن نوجوانان",former:"بازیکن سابق"}[p.category]||"بازیکن")}
   function roleEn(p){return p.positionEn||({senior:"Senior player",youth:"Youth player",junior:"Junior player",former:"Former player"}[p.category]||"Player")}
   async function render(p){put("nameFa",p.nameFa||p.name||p.name_fa||p.fullNameFa);put("nameEn",p.nameEn||"");put("roleFa",roleFa(p));put("roleEn",roleEn(p));const serial="ABC-"+String(p.cardNumber||0).padStart(5,"0");put("serialFa",serial);put("serialEn",serial);put("issuedEn",fmt(p.cardIssuedAt));put("expiryEn",fmt(p.cardExpiresAt));put("expiryFa",fmt(p.cardExpiresAt));const expired=p.cardExpiresAt&&new Date(p.cardExpiresAt+"T23:59:59Z")<new Date();put("validStatus",expired?"EXPIRED":"VALID");$("validStatus").style.color=expired?"#b42318":"#16734b";if(p.photo)$("photo").src=p.photo;else $("photo").style.display="none";const url=location.origin+"/player/"+encodeURIComponent(p.id);$("qr").src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=2&data="+encodeURIComponent(url);try{const s=await fetch("/api/site-settings",{cache:"no-store"}).then(r=>r.ok?r.json():{});if(s.logoUrl){$("logoFa").src=s.logoUrl;$("logoEn").src=s.logoUrl}else{$("logoFa").style.display="none";$("logoEn").style.display="none"}}catch{$("logoFa").style.display="none";$("logoEn").style.display="none"}$("front").classList.remove("hidden");$("back").classList.remove("hidden")}
   fetch("/api/players/"+encodeURIComponent(playerId),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("missing");return r.json()}).then(render).catch(()=>{$("error").classList.remove("hidden");$("hint").classList.add("hidden")});
   </script></body></html>`;
   return new Response(html,{headers:{...SECURITY_HEADERS,"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
  }
  const assetResponse=await env.ASSETS.fetch(request);
  const assetHeaders=new Headers(assetResponse.headers);
  for(const [name,value] of Object.entries(SECURITY_HEADERS))assetHeaders.set(name,value);
  return new Response(assetResponse.body,{status:assetResponse.status,statusText:assetResponse.statusText,headers:assetHeaders});
 }
};