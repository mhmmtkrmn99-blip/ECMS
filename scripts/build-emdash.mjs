import {spawnSync} from 'node:child_process';
const result=spawnSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{stdio:'inherit',env:{TOKIO_WORKER_THREADS:'1',RAYON_NUM_THREADS:'1',UV_THREADPOOL_SIZE:'1',...process.env}});if(result.error)throw result.error;
process.exit(result.status??1);
