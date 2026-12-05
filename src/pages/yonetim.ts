import type {APIRoute} from 'astro';
export const GET:APIRoute=()=>new Response(null,{status:302,headers:{Location:'/_emdash/admin/','X-Robots-Tag':'noindex','Cache-Control':'no-store'}});
