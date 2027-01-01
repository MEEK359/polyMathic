const crypto=require("crypto");
function sign(p){const d=Buffer.from(JSON.stringify(p)).toString("base64url");return d+"."+crypto.createHmac("sha256",process.env.SESSION_SECRET).update(d).digest("base64url")}
function verify(t){try{const [d,s]=String(t||"").split(".");if(!d||!s)return null;const e=crypto.createHmac("sha256",process.env.SESSION_SECRET).update(d).digest(),g=Buffer.from(s,"base64url");if(e.length!==g.length||!crypto.timingSafeEqual(e,g))return null;const p=JSON.parse(Buffer.from(d,"base64url").toString());return p.exp>Date.now()?p:null}catch{return null}}
function cors(r){r.setHeader("Access-Control-Allow-Origin",process.env.APP_ORIGIN||"*");r.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");r.setHeader("Access-Control-Allow-Headers","Content-Type,Authorization")}
function passwordHash(p,s=crypto.randomBytes(16).toString("hex")){return {salt:s,hash:crypto.scryptSync(p,s,64).toString("hex")}}
function passwordOk(p,s,h){const a=crypto.scryptSync(p,s,64),b=Buffer.from(h,"hex");return a.length===b.length&&crypto.timingSafeEqual(a,b)}
module.exports={sign,verify,cors,passwordHash,passwordOk};