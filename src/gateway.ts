import {createApp} from './server.mjs';
type GatewayConfig={port:number;host:string};
const config:GatewayConfig={port:Number(process.env.PORT||3000),host:process.env.HOST||'127.0.0.1'};
const app=createApp();app.server.listen(config.port,config.host,()=>console.log('Model Relay listening on '+config.port));
process.on('SIGTERM',()=>{app.close();process.exit(0)});