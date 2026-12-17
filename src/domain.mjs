import {fail,required,number,id,now,words,similarity,completion} from './server.mjs';
import {configuredProviders,requestModel} from './routing.ts';
export const serviceName="Model Relay";
export const operations=[
  {
    "path": "/api/complete",
    "title": "Route completion",
    "description": "Try configured providers in order; reuse identical requests for five minutes.",
    "method": "POST",
    "example": {
      "prompt": "Summarize the benefits of automated testing.",
      "system": "Be concise."
    }
  },
  {
    "path": "/api/providers",
    "title": "Provider configuration",
    "description": "Inspect configured model slots.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/usage",
    "title": "Usage metrics",
    "description": "Aggregate success, latency and token consumption.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/clear-cache",
    "title": "Clear cache",
    "description": "Invalidate cached responses.",
    "method": "POST",
    "example": {}
  }
];
export function setup(db){db.exec(`CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,provider TEXT,status TEXT,duration INTEGER,prompt_tokens INTEGER,completion_tokens INTEGER,created TEXT);
CREATE TABLE IF NOT EXISTS cache(key TEXT PRIMARY KEY,result TEXT,expires INTEGER);`);}
export const handlers={

 'POST /api/complete':async(d,b)=>{const prompt=required(b.prompt,'prompt'),system=String(b.system||'Answer clearly and accurately.');const providers=configuredProviders();
 if(!providers.length)fail('Configure at least one model provider',503);
 const cacheKey=JSON.stringify([providers.map(p=>[p.name,p.model]),prompt,system]),hit=d.prepare('SELECT result FROM cache WHERE key=? AND expires>?').get(cacheKey,Date.now());if(hit)return {...JSON.parse(hit.result),cached:true};
 for(const p of providers){const t=Date.now();try{const response=await requestModel(p,system,prompt);const result={...response,provider:p.name,cached:false};d.prepare('INSERT INTO requests VALUES(?,?,?,?,?,?,?)').run(id(),p.name,'ok',Date.now()-t,response.usage?.prompt_tokens||0,response.usage?.completion_tokens||0,now());d.prepare('INSERT INTO cache VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET result=excluded.result,expires=excluded.expires').run(cacheKey,JSON.stringify(result),Date.now()+300000);return result;}catch(e){d.prepare('INSERT INTO requests VALUES(?,?,?,?,?,?,?)').run(id(),p.name,'error',Date.now()-t,0,0,now());}}fail('All configured providers failed',502);},
 'GET /api/usage':d=>d.prepare('SELECT provider,status,count(*) requests,round(avg(duration),1) avg_ms,sum(prompt_tokens) prompt_tokens,sum(completion_tokens) completion_tokens FROM requests GROUP BY provider,status').all(),
 'GET /api/providers':()=>['PRIMARY','SECONDARY'].map(n=>({name:n,configured:!!(process.env[n+'_BASE_URL']&&process.env[n+'_API_KEY']&&process.env[n+'_MODEL']),model:process.env[n+'_MODEL']||null})),
 'POST /api/clear-cache':d=>({deleted:d.prepare('DELETE FROM cache').run().changes})

};
