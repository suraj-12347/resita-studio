export const money=v=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(v)||0);
export const dateTime=v=>v?new Date(v).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"—";
export const titleCase=v=>String(v||"").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());
export const slugify=v=>String(v||"").normalize("NFKD").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const qs=o=>{const p=new URLSearchParams();Object.entries(o).forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=="")p.set(k,String(v));});return p.toString();};
export const imageUrl=u=>{if(!u)return "";if(/^https?:\/\//i.test(u))return u;const origin=(import.meta.env.VITE_API_BASE_URL||"http://localhost:5000/api/v1").replace(/\/api\/v1\/?$/,"");return `${origin}${u.startsWith("/")?"":"/"}${u}`;};
