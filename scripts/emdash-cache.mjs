import {createRequire} from 'node:module';

const routeContext=createRequire(import.meta.url)
 .resolve('emdash/internal/middleware/request-context').replaceAll('\\','/');

export function guardDisabledRouteCache(){
 const unguarded='function optOutOfRouteCache(cache) {\n\tcache?.set(false);\n}';
 return {
  name:'ecms-emdash-disabled-route-cache',
  enforce:'pre',
  transform(code,id){
   if(id.split('?')[0].replaceAll('\\','/')!==routeContext||!code.includes(unguarded))return;
   // EmDash 1.6 calls set(false) on Astro's disabled cache. Keep the opt-out
   // exactly as before for configured providers and skip the disabled handle.
   return {code:code.replace(unguarded,'function optOutOfRouteCache(cache) {\n\tif(cache?.enabled)cache.set(false);\n}'),map:null};
  },
 };
}
