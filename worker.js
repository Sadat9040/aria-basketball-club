const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" }
});
const fields = ["name","category","position","jerseyNumber","dob","height","basketballStart","joiningYear","status","nationalTeamVerified","nationalTeamDetails","previousClubs","awards","bio","photo"];
function toPublic(row) {
  return { id:row.id, name:row.name, nameEn:row.name_en||"", category:row.category, position:row.position, positionEn:row.position_en||"",
    jerseyNumber:row.jersey_number, dob:row.dob, height:row.height, basketballStart:row.basketball_start, joiningYear:row.joining_year,
    status:row.status, nationalTeamVerified:row.national_team_verified===1, nationalTeamDetails:row.national_team_details,
    nationalTeamDetailsEn:row.national_team_details_en||"", previousClubs:row.previous_clubs, previousClubsEn:row.previous_clubs_en||"",
    awards:row.awards, awardsEn:row.awards_en||"", bio:row.bio, bioEn:row.bio_en||"", photo:row.photo_url };
}
function clean(v) { return v == null ? null : String(v).trim().slice(0,5000); }
function cleanPhoto(v) { return v == null ? null : String(v).trim().slice(0,1500000); }
export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/")) {
   if(request.method==="OPTIONS") return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,PUT,OPTIONS","access-control-allow-headers":"content-type,x-admin-key"}});
   if(url.pathname==="/api/uploads" && request.method==="POST") {
    if(!env.ADMIN_API_KEY || request.headers.get("x-admin-key")!==env.ADMIN_API_KEY) return json({error:"دسترسی مدیر تأیید نشد."},401);
    if(!env.GETPRONTO_API_KEY) return json({error:"کلید Get Pronto در Cloudflare تنظیم نشده است."},503);
    let form;
    try { form=await request.formData(); } catch { return json({error:"فایل عکس دریافت نشد."},400); }
    const file=form.get("photo");
    if(!file || typeof file.arrayBuffer!=="function") return json({error:"لطفاً یک عکس انتخاب کنید."},400);
    if(!String(file.type||"").startsWith("image/")) return json({error:"فقط فایل عکس قابل قبول است."},400);
    if(file.size>10*1024*1024) return json({error:"حجم عکس باید کمتر از ۱۰ مگابایت باشد."},400);
    const auth={"Authorization":"ApiKey "+env.GETPRONTO_API_KEY,"Content-Type":"application/json"};
    try {
      const presign=await fetch("https://api.getpronto.io/v1/upload/presign",{
        method:"POST",
        headers:auth,
        body:JSON.stringify({
          filename:file.name||"aria-player.jpg",
          mimetype:file.type||"image/jpeg",
          size:file.size,
          customFilename:"aria-player-"+Date.now()+".jpg",
          folderName:"aria-players"
        })
      });
      const p=await presign.json();
      if(!presign.ok || !p.uploadUrl || !p.pendingUploadId) {
        const message=p.message||p.error||"Get Pronto آدرس آپلود را نداد. کلید API را بررسی کنید.";
        return json({error:message},presign.status===401||presign.status===403?presign.status:502);
      }
      const sent=await fetch(p.uploadUrl,{
        method:"PUT",
        headers:{"Content-Type":file.type||"application/octet-stream"},
        body:file
      });
      if(!sent.ok) return json({error:"ارسال عکس به فضای ابری ناموفق بود."},502);
      const confirmed=await fetch("https://api.getpronto.io/v1/upload/confirm",{
        method:"POST",
        headers:auth,
        body:JSON.stringify({pendingUploadId:p.pendingUploadId})
      });
      const c=await confirmed.json();
      if(!confirmed.ok || !c.file) {
        const message=c.message||c.error||"تأیید ذخیره عکس ناموفق بود.";
        return json({error:message},confirmed.status===401||confirmed.status===403?confirmed.status:502);
      }
      return json({ok:true,url:c.file.rawUrl||c.file.secureUrl||c.file.secureThumbnailUrl,fileId:c.file.id});
    } catch(e) {
      return json({error:"ارتباط با Get Pronto برقرار نشد. لطفاً دوباره تلاش کنید."},502);
    }
   }
   if(!env.DB) return json({error:"D1 binding is not configured"},503);
   if(url.pathname==="/api/national-players" && request.method==="GET") {
    const {results=[]}=await env.DB.prepare("SELECT * FROM players WHERE national_team_verified=1 AND status='current' ORDER BY category,name").all();
    return json(results.map(toPublic));
   }
   if(url.pathname==="/api/players" && request.method==="GET") {
    if(!env.ADMIN_API_KEY || request.headers.get("x-admin-key")!==env.ADMIN_API_KEY) return json({error:"دسترسی مدیر تأیید نشد."},401);
    const {results=[]}=await env.DB.prepare("SELECT * FROM players ORDER BY name").all();
    return json(results.map(toPublic));
   }
   if((url.pathname==="/api/players" || url.pathname.startsWith("/api/players/")) && ["POST","PUT"].includes(request.method)) {
    if(!env.ADMIN_API_KEY || request.headers.get("x-admin-key")!==env.ADMIN_API_KEY) return json({error:"دسترسی مدیر تأیید نشد."},401);
    const data=await request.json();
    if(!data.name || !["senior","youth","junior","former"].includes(data.category)) return json({error:"نام و کتگوری معتبر الزامی است."},400);
    const id=url.pathname==="/api/players" ? crypto.randomUUID() : decodeURIComponent(url.pathname.split("/").pop());
    const vals=[clean(data.name),clean(data.nameEn),clean(data.category),clean(data.position),clean(data.positionEn),clean(data.jerseyNumber),clean(data.dob),clean(data.height),clean(data.basketballStart),clean(data.joiningYear),clean(data.status)||"current",data.nationalTeamVerified?1:0,clean(data.nationalTeamDetails),clean(data.nationalTeamDetailsEn),clean(data.previousClubs),clean(data.previousClubsEn),clean(data.awards),clean(data.awardsEn),clean(data.bio),clean(data.bioEn),cleanPhoto(data.photo)];
    if(request.method==="POST") {
      await env.DB.prepare("INSERT INTO players (id,name,name_en,category,position,position_en,jersey_number,dob,height,basketball_start,joining_year,status,national_team_verified,national_team_details,national_team_details_en,previous_clubs,previous_clubs_en,awards,awards_en,bio,bio_en,photo_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...vals).run();
    } else {
      await env.DB.prepare("UPDATE players SET name=?,name_en=?,category=?,position=?,position_en=?,jersey_number=?,dob=?,height=?,basketball_start=?,joining_year=?,status=?,national_team_verified=?,national_team_details=?,national_team_details_en=?,previous_clubs=?,previous_clubs_en=?,awards=?,awards_en=?,bio=?,bio_en=?,photo_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals,id).run();
    }
    return json({ok:true,id});
   }
   if(url.pathname.startsWith("/api/players/") && request.method==="GET") {
    const id=decodeURIComponent(url.pathname.split("/").pop());
    const row=await env.DB.prepare("SELECT * FROM players WHERE id=?").bind(id).first();
    return row?json(toPublic(row)):json({error:"بازیکن پیدا نشد."},404);
   }
   return json({error:"Not found"},404);
  }
  return env.ASSETS.fetch(request);
 }
};
