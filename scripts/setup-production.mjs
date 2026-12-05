import {existsSync,chmodSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

function run(...args){
 const result=spawnSync(process.execPath,args,{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
}
const transfer=process.argv.includes('--transfer');
if(process.argv.slice(2).some(arg=>arg!=='--transfer'))throw new Error('Usage: npm run cms:setup -- [--transfer]');
if(!existsSync('.env'))throw new Error('Copy .env.example to .env and set EMDASH_SITE_URL.');
chmodSync('.env',0o600);
process.loadEnvFile('.env');
if(!process.env.EMDASH_SITE_URL)throw new Error('Set EMDASH_SITE_URL in .env.');
if(existsSync(join(process.env.EMDASH_DATA_DIR||'./data','emdash.db')))throw new Error('For an existing site, run npm run build. Use an empty data directory for a fresh setup.');
run('node_modules/emdash/dist/cli/index.mjs','secrets','generate','--write','.env');
run('scripts/build-emdash.mjs');
console.log(transfer?'Transfer target ready. Select the import option in setup.':'Open /_emdash/admin/ to create the first administrator.');

