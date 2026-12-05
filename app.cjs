const {existsSync}=require('node:fs');
if(existsSync('.env'))process.loadEnvFile('.env');
process.env.NODE_ENV='production';
import('./dist/server/entry.mjs').catch(error=>{console.error(error);process.exitCode=1;});
