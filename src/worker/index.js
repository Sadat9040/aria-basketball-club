const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const allowedCategories = new Set(["senior", "youth", "junior", "former"]);
const fields = ["name","category","position","jersey_number","dob","height_cm","basketball_start_year","joining_year","status","national_team_verified","national_team_details","previous_clubs","awards","bio","photo_url","published"];
function cleanPlayer(input) {
  const p = {};
  for (const key of fields) if (Object.hasOwn(input, key)) p[key] = input[key];
  if (typeof p.name !== "string" || !p.name.trim()) throw new Error("نام بازیکن الزامی است.");
  if (!allowedCategories.has(p.category)) throw new Error("کتگوری نامعتبر است.");
  p.name = p.name.trim();
  for (const key of ["national_team_verified","published"]) if (key in p) p[key] = p[key] ? 1 : 0;
  return p;
}
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
   if (!env.ABC_DB) return json({error:"Database is not configured."},503);
   if (request.method === "GET" && url.pathname === "/api/national-players") {
    const { results } = await env.ABC_DB.prepare("SELECT id,name,category,position,jersey_number,height_cm,dob,basketball_start_year,joining_year,national_team_details,previous_clubs,awards,bio,photo_url FROM players WHERE published=1 AND national_team_verified=1 AND status='current' AND category IN ('senior','youth','junior') ORDER BY category, name").all();
    return json({players:results});
   }
   const match = url.pathname.match(/^\/api\/players\/([A-Za-z0-9_-]+)$/);
   if (request.method === "GET" && match) {
    const p = await env.ABC_DB.prepare("SELECT id,name,category,position,jersey_number,dob,height_cm,basketball_start_year,joining_year,status,national_team_verified,national_team_details,previous_clubs,awards,bio,photo_url FROM players WHERE id=? AND published=1").bind(match[1]).first();
    return p ? json({player:p}) : json({error:"Player not found"},404);
   }
   if (request.method === "POST" && url.pathname === "/api/admin/players") {
    const token = request.headers.get("authorization") || "";
    if (!env.ADMIN_API_TOKEN || token !== `Bearer ${env.ADMIN_API_TOKEN}`) return json({error:"Unauthorized"},401);
    let body; try { body = await request.json(); } catch { return json({error:"Invalid JSON"},400); }
    try {
     const p = cleanPlayer(body);
     const id = crypto.randomUUID();
     const cols = ["id",...Object.keys(p)];
     const vals = [id,...Object.values(p)];
     await env.ABC_DB.prepare(`INSERT INTO players (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`).bind(...vals).run();
     return json({id},201);
    } catch(e) { return json({error:e.message || "Invalid player"},400); }
   }
   return json({error:"Not found"},404);
  }
  return env.ASSETS.fetch(request);
 }
};
