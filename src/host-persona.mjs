import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {roleForSelection,CHARACTERS,buildCharacterRegistry} from './state.mjs';
import {loadCustomPacks} from './custom-pack.mjs';

export async function installPersona(ctx){
 const root=fileURLToPath(new URL('../skills/',import.meta.url));
 const builtinDefinitions=new Map();
 for(const role of ['tig','lpd','lpdcat']){
   const folder=join(root,'nekojishi-'+role);const path=join(folder,'SKILL.md');const raw=await readFile(path,'utf8');
   const content=raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'').trim();
   const description=raw.match(/^description:\s*(.+)$/m)?.[1]??CHARACTERS[role].name;
   builtinDefinitions.set(role,{content,folder,custom:false});
   ctx.skills.register({name:'nekojishi-'+role,description,content,path,source:'bundled',resourceBase:{kind:'directory',path:folder}});
 }

 let customDefinitions=new Map();
 let registry={...CHARACTERS};
 const refreshCustom=async()=>{
   const packs=await loadCustomPacks();
   const nextDefs=new Map();
   for(const pack of packs){
     for(const ch of pack.characters){
       if(ch.prompt){
         nextDefs.set(ch.key,{content:ch.prompt,name:ch.name,packName:pack.name,custom:true});
       }
     }
   }
   customDefinitions=nextDefs;
   registry=buildCharacterRegistry(packs);
 };
 await refreshCustom();

 const lookupDefinition=role=>builtinDefinitions.get(role)??customDefinitions.get(role)??null;
 const isKnownRole=role=>builtinDefinitions.has(role)||Object.hasOwn(registry,role)&&role!=='none';

 const stateDirectory=join(process.env.DSH_HOME??fileURLToPath(new URL('../.local-state/',import.meta.url)),'customizations','nekojishi');
 const stateFile=join(stateDirectory,'role-bindings.json');
 let bindings={},defaultRole=null;
 try{
   const saved=JSON.parse(await readFile(stateFile,'utf8'));
   defaultRole=isKnownRole(saved.defaultRole)?saved.defaultRole:null;
   for(const [id,role] of Object.entries(saved.bindings??saved)){
     if(/^[\w-]{1,160}$/.test(id)&&(role===null||isKnownRole(role)))bindings[id]=role;
   }
 }catch(error){
   if(error.code!=='ENOENT')ctx.logger.warn('Nekojishi role bindings could not be read');
 }

 let pending=Promise.resolve();
 const save=()=>{
   const data=JSON.stringify({defaultRole,bindings},null,2);
   pending=pending.catch(()=>{}).then(async()=>{
     await mkdir(stateDirectory,{recursive:true});
     await writeFile(stateFile+'.tmp',data);
     await rename(stateFile+'.tmp',stateFile);
   });
   return pending;
 };

 ctx.systemPrompt.context({
   name:'nekojishi:character-expression',
   order:850,
   required:true,
   interpolate:false,
   text:context=>{
     const id=context.agent?.id??context.scope?.id;
     const role=Object.hasOwn(bindings,id)?bindings[id]:defaultRole;
     const skill=lookupDefinition(role);
     if(skill){
       if(skill.custom){
         return `<nekojishi-character-expression custom="true" role="${role}" name="${skill.name}">\n${skill.content}\n仅调整表达口吻，保持原有模型、工具权限与真实完成判断不变。\n</nekojishi-character-expression>`;
       }
       return `<nekojishi-character-expression skill="nekojishi-${role}">\n${skill.content}\n技能资源目录：${skill.folder}\n</nekojishi-character-expression>`;
     }
     return Object.hasOwn(bindings,id)
       ? '<nekojishi-character-expression active="false">当前已关闭人物表达。历史角色台词仅作对话记录，本次任务使用原生 Agent 的专业表达，继续原任务与工具权限。</nekojishi-character-expression>'
       : '';
   },
 });

 ctx.effect(()=>ctx.webServer.register({
   kind:'exact',
   path:'/nekojishi-ui/persona',
   handler:async(req,res)=>{
     const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
     if(req.method!=='POST'){send(405,{error:'POST required'});return;}
     let size=0,chunks=[];
     for await(const chunk of req){size+=chunk.length;if(size>4096){send(413,{error:'Request too large'});return;}chunks.push(chunk);}
     let body;try{body=JSON.parse(Buffer.concat(chunks));}catch{send(400,{error:'Invalid JSON'});return;}
     const {sessionId,left,right,enabled}=body;
     if(sessionId!==null&&(typeof sessionId!=='string'||!/^[\w-]{1,160}$/.test(sessionId))||!Object.hasOwn(registry,left)||!Object.hasOwn(registry,right)||typeof enabled!=='boolean'){
       send(400,{error:'Invalid character selection'});return;
     }
     const role=roleForSelection(left,right,enabled,registry);
     const previous=sessionId===null?defaultRole:bindings[sessionId]??null;
     const defaultChanged=defaultRole!==role;
     defaultRole=role;
     if(sessionId!==null)bindings[sessionId]=role;
     if(previous!==role||defaultChanged){await save();ctx.emit('system-prompt/change');}
     const skillId=role?(role.startsWith('custom:')?role:'nekojishi-'+role):null;
     send(200,{role,skill:skillId});
   },
 }),'nekojishi: session character binding');

 return {refreshCustom};
}
