export interface Provider { name:string; base:string; key:string; model:string }
export interface ModelUsage { prompt_tokens?:number; completion_tokens?:number }
export interface ModelResult { content:string; usage:ModelUsage|null; model:string }
export function configuredProviders(env:NodeJS.ProcessEnv=process.env):Provider[]{
 const providers:Provider[]=[];
 for(const name of ['PRIMARY','SECONDARY']){
  const base=env[name+'_BASE_URL'],key=env[name+'_API_KEY'],model=env[name+'_MODEL'];
  if(base&&key&&model)providers.push({name,base,key,model});
 }
 if(!providers.length&&env.AI_BASE_URL&&env.AI_API_KEY&&env.AI_MODEL)providers.push({name:'DEFAULT',base:env.AI_BASE_URL,key:env.AI_API_KEY,model:env.AI_MODEL});
 return providers;
}
export async function requestModel(provider:Provider,system:string,prompt:string):Promise<ModelResult>{
 const response=await fetch(provider.base.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+provider.key,'Content-Type':'application/json'},body:JSON.stringify({model:provider.model,messages:[{role:'system',content:system},{role:'user',content:prompt}],temperature:0.2}),signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('Provider returned HTTP '+response.status);
 const data=await response.json() as {choices?:{message?:{content?:unknown}}[];usage?:ModelUsage;model?:string};
 const content=data.choices?.[0]?.message?.content;
 if(typeof content!=='string')throw Error('Invalid model response');return {content,usage:data.usage||null,model:data.model||provider.model};
}
