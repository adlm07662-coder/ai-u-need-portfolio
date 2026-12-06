import { SUPABASE_ANON_KEY, SUPABASE_URL, hasBackend } from './config';
const TOKEN_KEY='aiuneed_admin_token';
export type Project = { id: string; title: string; category: string; description: string; media_url: string; media_type: 'image'|'video'; featured: boolean; published?: boolean; created_at?: string };
export const backendReady=hasBackend;
export function getToken(){return localStorage.getItem(TOKEN_KEY)||''}
export function setToken(v:string){if(v)localStorage.setItem(TOKEN_KEY,v);else localStorage.removeItem(TOKEN_KEY)}
async function request(path:string, options:RequestInit={}){if(!hasBackend)throw new Error('Backend is not configured');const token=getToken();const headers=new Headers(options.headers);headers.set('apikey',SUPABASE_ANON_KEY!);headers.set('Authorization',`Bearer ${token||SUPABASE_ANON_KEY}`);if(options.body && !(options.body instanceof FormData))headers.set('Content-Type','application/json');const res=await fetch(`${SUPABASE_URL}/rest/v1/${path}`,{...options,headers});if(!res.ok)throw new Error(await res.text());if(res.status===204)return null;return res.json()}
export async function signIn(email:string,password:string){const res=await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:SUPABASE_ANON_KEY!,'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!res.ok)throw new Error('Invalid login or authentication is not configured');const data=await res.json();setToken(data.access_token);return data}
export async function signOut(){setToken('')}
export async function getProjects(publishedOnly=false):Promise<Project[]>{return await request(`projects?select=*&order=created_at.desc${publishedOnly?'&published=eq.true':''}`)||[]}
export async function saveProject(p:Partial<Project>){return await request('projects',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(p)})}
export async function deleteProject(id:string){await request(`projects?id=eq.${encodeURIComponent(id)}`,{method:'DELETE'})}
export async function uploadMedia(file:File){const ext=file.name.split('.').pop()||'bin';const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;const token=getToken();const res=await fetch(`${SUPABASE_URL}/storage/v1/object/portfolio/${path}`,{method:'POST',headers:{apikey:SUPABASE_ANON_KEY!,Authorization:`Bearer ${token}`,'Content-Type':file.type||'application/octet-stream','x-upsert':'false'},body:file});if(!res.ok)throw new Error(await res.text());return `${SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`}
export async function getMessages(){return await request('messages?select=*&order=created_at.desc')||[]}
export async function recordVisit(){if(!hasBackend||sessionStorage.getItem('aiuneed_visit_recorded'))return;const res=await fetch(`${SUPABASE_URL}/rest/v1/rpc/increment_site_visits`,{method:'POST',headers:{apikey:SUPABASE_ANON_KEY!,'Content-Type':'application/json'},body:'{}'});if(res.ok)sessionStorage.setItem('aiuneed_visit_recorded','1')}
export async function getVisitCount():Promise<number>{const rows=await request('site_stats?select=visits&id=eq.true');return Number(rows?.[0]?.visits||0)}

export type CVRecord = { id: boolean; file_url: string; file_name: string; updated_at?: string };
export type Testimonial = { id: string; client_name: string; role: string; quote: string; published: boolean; created_at?: string };
export async function getCV(): Promise<CVRecord | null> { const rows=await request('site_cv?select=*&id=eq.true'); return rows?.[0] || null; }
export async function saveCV(file: File): Promise<CVRecord> {
  if(file.type!=='application/pdf') throw new Error('Please choose a PDF file.');
  if(file.size>20*1024*1024) throw new Error('CV must be 20 MB or smaller.');
  const path=`cv/${Date.now()}-${crypto.randomUUID()}.pdf`; const token=getToken();
  const res=await fetch(`${SUPABASE_URL}/storage/v1/object/portfolio/${path}`,{method:'POST',headers:{apikey:SUPABASE_ANON_KEY!,Authorization:`Bearer ${token}`,'Content-Type':'application/pdf','x-upsert':'false'},body:file});
  if(!res.ok) throw new Error(await res.text());
  const file_url=`${SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
  const rows=await request('site_cv?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({id:true,file_url,file_name:file.name,updated_at:new Date().toISOString()})});
  return rows?.[0] || {id:true,file_url,file_name:file.name};
}
export async function getTestimonials(publishedOnly=true): Promise<Testimonial[]> { return await request(`testimonials?select=*&order=created_at.desc${publishedOnly?'&published=eq.true':''}`)||[]; }
export async function saveTestimonial(t:Partial<Testimonial>) { return await request('testimonials',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(t)}); }
export async function deleteTestimonial(id:string) { await request(`testimonials?id=eq.${encodeURIComponent(id)}`,{method:'DELETE'}); }
