const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" }
});
const fields = ["name","category","position","jerseyNumber","dob","height","basketballStart","joiningYear","status","nationalTeamVerified","nationalTeamDetails","previousClubs","awards","bio","photo"];
function toPublic(row) {
  return { id:row.id, name:row.name, category:row.category, position:row.position, jerseyNumber:row.jersey_number,
    dob:row.dob, height:row.height, basketballStart:row.basketball_start, joiningYear:row.joining_year,
    status:row.status, nationalTeamVerified:row.national_team_verified===1, nationalTeamDetails:row.national_team_details,
    previousClubs:row.previous_clubs, awards:row.awards, bio:row.bio, photo:row.photo_url };
}
function clean(v) { return v == null ? null : String(v).trim().slice(0,5000); }
export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith("/uploads/") && request.method==="GET") {
   if(!env.PHOTOS) return new Response("Photo storage is not configured",503);
   const key=decodeURIComponent(url.pathname.slice("/uploads/".length));
   const obj=await env.PHOTOS.get(key);
   if(!obj) return new Response("Not found",404);
   const headers=new Headers();
   obj.writeHttpMetadata(headers);
   headers.set("etag",obj.httpEtag);
   headers.set("cache-control","public, max-age=31536000, immutable");
   return new Response(obj.body,{headers});
  }
  if(url.pathname.startsWith("/api/")) {
   if(request.method==="OPTIONS") return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,PUT,OPTIONS","access-control-allow-headers":"content-type,x-admin-key"}});
   if(!env.DB) return json({error:"D1 binding is not configured"},503);
   if(url.pathname==="/api/uploads" && request.method==="POST") {
    if(!env.ADMIN_API_KEY || request.headers.get("x-admin-key")!==env.ADMIN_API_KEY) return json({error:"دسترسی مدیر تأیید نشد."},401);
    if(!env.PHOTOS) return json({error:"فضای ذخیره عکس تنظیم نشده است."},503);
    const form=await request.formData();
    const file=form.get("photo");
    if(!file || typeof file==="string") return json({error:"لطفاً عکس انتخاب کنید."},400);
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)) return json({error:"فقط عکس JPG، PNG یا WEBP مجاز است."},400);
    if(file.size>5*1024*1024) return json({error:"حجم عکس نباید بیشتر از ۵ مگابایت باشد."},400);
    const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
    const key=crypto.randomUUID()+"."+ext;
    await env.PHOTOS.put(key,file.stream(),{httpMetadata:{contentType:file.type}});
    return json({ok:true,url:new URL("/uploads/"+encodeURIComponent(key),url.origin).toString()});
   }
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
    const vals=[clean(data.name),clean(data.category),clean(data.position),clean(data.jerseyNumber),clean(data.dob),clean(data.height),clean(data.basketballStart),clean(data.joiningYear),clean(data.status)||"current",data.nationalTeamVerified?1:0,clean(data.nationalTeamDetails),clean(data.previousClubs),clean(data.awards),clean(data.bio),clean(data.photo)];
    if(request.method==="POST") {
      await env.DB.prepare("INSERT INTO players (id,name,category,position,jersey_number,dob,height,basketball_start,joining_year,status,national_team_verified,national_team_details,previous_clubs,awards,bio,photo_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,...vals).run();
    } else {
      await env.DB.prepare("UPDATE players SET name=?,category=?,position=?,jersey_number=?,dob=?,height=?,basketball_start=?,joining_year=?,status=?,national_team_verified=?,national_team_details=?,previous_clubs=?,awards=?,bio=?,photo_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals,id).run();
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
