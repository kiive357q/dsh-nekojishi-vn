import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {CHARACTERS,MOODS,SCENES,sceneFor,normalizePreferences,moodFromFacts,geometry,roleForSelection,buildCharacterRegistry,buildSceneList} from './state.mjs';
import {LOCALE_LABELS,SUPPORTED_LOCALES,moodLabel,resolveLocale,translate} from './i18n.mjs';
import {MusicPlayer} from './music.jsx';
import resourcePack from './resource-pack.json';

const gameResources=resourcePack.kind==='game';
const ID='dsh-nekojishi-vn';
const asset=name=>`/nekojishi-assets/${encodeURIComponent(name)}`;
const spriteSrc=(entry,expression)=>entry?.custom?(entry[expression]??entry.normal):entry?.[expression]?asset(entry[expression]):'';
const portraitSrc=(roleKey,entry,moodPortrait)=>entry?.custom?(entry.portrait??entry.normal):asset(`${roleKey}-portrait-${moodPortrait}.png`);
const sceneSrc=scene=>scene?.url?scene.url:asset(scene.file);
const currentSession=list=>Object.values(list?.byId??{}).find(item=>(item?.retainedBy?.mainView??0)>0)?.id;
export const inject=['slots','layout','theme','sessions','uiSession','sidebarRight','uiWorkspace'];

function readFileAsPayload(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve({filename:file.name,data:String(reader.result??'')});
    reader.onerror=()=>reject(new Error('Failed to read file: '+file.name));
    reader.readAsDataURL(file);
  });
}

function makeUI(){
  let saved;try{saved=JSON.parse(localStorage.getItem('dsh.nekojishi.preferences.v1')??'null');}catch{saved=null;}
  let customPacks=[];
  let characters=buildCharacterRegistry(customPacks);
  let scenes=buildSceneList(customPacks);
  let snapshot={preferences:normalizePreferences(saved,{characters,extraScenes:scenes}),panel:null,notice:'',customPacks};
  const listeners=new Set();
  const update=value=>{snapshot={...snapshot,...value};for(const listener of listeners)listener();};
  return {
    getSnapshot:()=>snapshot,
    subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);},
    panel:panel=>update({panel,notice:''}),
    notice:notice=>update({notice}),
    setCustomPacks:packs=>{
      customPacks=Array.isArray(packs)?packs:[];
      characters=buildCharacterRegistry(customPacks);
      scenes=buildSceneList(customPacks);
      let persisted=saved;try{persisted=JSON.parse(localStorage.getItem('dsh.nekojishi.preferences.v1')??'null')??snapshot.preferences;}catch{}
      const preferences=normalizePreferences({...snapshot.preferences,...persisted},{characters,extraScenes:scenes});
      update({customPacks,preferences});
    },
    preferences:patch=>{
      const preferences=normalizePreferences({...snapshot.preferences,...patch},{characters,extraScenes:scenes});
      try{localStorage.setItem('dsh.nekojishi.preferences.v1',JSON.stringify(preferences));}catch(error){console.warn('Nekojishi preferences could not be saved',error);}
      update({preferences});
    },
  };
}

/** Incremental event consumption: never walk the complete transcript per token. */
function makeMood(ctx){
  let snapshot={id:undefined,mood:'idle'},binding,offBinding=[],lastEvent,latestTurnEnd,lastRevision;
  const listeners=new Set();
  const release=()=>{for(const off of offBinding){try{off();}catch{}}offBinding=[];};
  const track=source=>{try{const off=source?.subscribe?.(publish);if(typeof off==='function')offBinding.push(off);}catch{}};
  const publish=()=>{
    const id=currentSession(ctx.sessions?.list?.getSnapshot?.()??{});
    let nextBinding;try{nextBinding=id===undefined?undefined:ctx.sessions.binding(id);}catch{nextBinding=undefined;}
    if(nextBinding!==binding){release();binding=nextBinding;lastEvent=undefined;latestTurnEnd=undefined;lastRevision=undefined;
      if(binding){track(binding.session);track(binding.eventSource);track(binding.session?.projections?.faceOf?.('goal'));}
    }
    const lifecycle=binding?.session?.getSnapshot?.();const events=binding?.eventSource?.getSnapshot?.();
    if(events&&events.revision!==lastRevision){
      const change=events.change;
      const entries=lastRevision===undefined||change?.kind==='replace'?events.entries:change?.kind==='append'?change.entries:change?.kind==='settle-assistant'&&change.entry?[change.entry]:[];
      for(const entry of entries??[]){const event=entry.event??entry;lastEvent=event;if(event.type==='turn/end')latestTurnEnd=event;}
      lastRevision=events.revision;
    }
    const pending=id===undefined?undefined:ctx.uiSession.sessionStatus.getSnapshot().get(id)?.pendingInteraction;
    const goalPhase=binding?.session.projections.faceOf('goal').getSnapshot()?.goal?.phase;
    const mood=moodFromFacts({pending,goalPhase,running:lifecycle?.running,openError:lifecycle?.openError,lastError:lifecycle?.lastAgentError,lastEvent,latestTurnEnd});
    if(snapshot.id!==id||snapshot.mood!==mood){snapshot={id,mood};for(const listener of listeners)listener();}
  };
  const off=[];for(const source of [ctx.sessions?.list,ctx.uiSession?.sessionStatus]){try{const stop=source?.subscribe?.(publish);if(typeof stop==='function')off.push(stop);}catch{}}
  publish();
  return {getSnapshot:()=>snapshot,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn);},dispose:()=>{for(const fn of off){try{fn();}catch{}}release();listeners.clear();}};
}

function GameButton({icon,label,onClick,disabled=false,...props}){
  return <button type="button" className="vn-game-button" aria-label={label} title={label} onClick={onClick} disabled={disabled} {...props}><img src={asset(`icon-${icon}-a.png`)} alt=""/><span className="vn-sr">{label}</span></button>;
}

function CustomPackStudio({locale,customPacks,onPacksUpdated}){
  const t=(key,vars)=>translate(locale,key,vars);
  const [packName,setPackName]=useState('');
  const [charName,setCharName]=useState('');
  const [prompt,setPrompt]=useState('');
  const [normalFile,setNormalFile]=useState(null);
  const [happyFile,setHappyFile]=useState(null);
  const [concernFile,setConcernFile]=useState(null);
  const [bgFile,setBgFile]=useState(null);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');

  const handleUpload=async event=>{
    event.preventDefault();
    if(!normalFile&&!bgFile){setStatus(t('customNeedAsset'));return;}
    const name=packName.trim()||charName.trim()||'Custom Pack';
    setBusy(true);setStatus('');
    try{
      const body={name,characterName:charName.trim()||name,prompt:prompt.trim()};
      if(normalFile)body.normal=await readFileAsPayload(normalFile);
      if(happyFile)body.happy=await readFileAsPayload(happyFile);
      if(concernFile)body.concern=await readFileAsPayload(concernFile);
      if(bgFile)body.background=await readFileAsPayload(bgFile);
      const res=await fetch('/nekojishi-ui/custom-packs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||`HTTP ${res.status}`);
      onPacksUpdated(data.packs??[]);
      setPackName('');setCharName('');setPrompt('');setNormalFile(null);setHappyFile(null);setConcernFile(null);setBgFile(null);
      setStatus(t('customSavedOk',{name:data.pack?.name??name}));
    }catch(error){
      setStatus(t('customFailed',{error:error.message}));
    }finally{setBusy(false);}
  };

  const handleDelete=async pack=>{
    setBusy(true);setStatus('');
    try{
      const res=await fetch(`/nekojishi-ui/custom-packs/${encodeURIComponent(pack.id)}`,{method:'DELETE'});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||`HTTP ${res.status}`);
      onPacksUpdated(data.packs??[]);
      setStatus(t('customDeletedOk',{name:pack.name}));
    }catch(error){
      setStatus(t('customFailed',{error:error.message}));
    }finally{setBusy(false);}
  };

  return <fieldset className="vn-custom-studio">
    <legend>{t('customPackSection')}</legend>
    <p className="vn-explanation">{t('customPackIntro')}</p>
    <form className="vn-custom-form" onSubmit={handleUpload}>
      <div className="vn-custom-row">
        <label><span>{t('customPackName')}</span><input type="text" value={packName} onChange={e=>setPackName(e.target.value)} placeholder={t('customPackNamePlaceholder')} maxLength={80}/></label>
        <label><span>{t('customCharName')}</span><input type="text" value={charName} onChange={e=>setCharName(e.target.value)} placeholder={t('customCharNamePlaceholder')} maxLength={40}/></label>
      </div>
      <div className="vn-custom-files">
        <label><span>{t('customNormalFile')}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>setNormalFile(e.target.files?.[0]??null)}/></label>
        <label><span>{t('customHappyFile')}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>setHappyFile(e.target.files?.[0]??null)}/></label>
        <label><span>{t('customConcernFile')}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>setConcernFile(e.target.files?.[0]??null)}/></label>
        <label><span>{t('customBgFile')}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>setBgFile(e.target.files?.[0]??null)}/></label>
      </div>
      <label className="vn-custom-prompt"><span>{t('customPrompt')}</span><textarea rows={2} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={t('customPromptPlaceholder')} maxLength={2000}/></label>
      <div className="vn-custom-actions"><button type="submit" className="vn-btn-primary" disabled={busy}>{busy?t('customUploading'):t('customUploadBtn')}</button>{status&&<span className="vn-custom-status" role="status">{status}</span>}</div>
    </form>
    <div className="vn-custom-list">
      <strong>{t('customInstalledList')}</strong>
      {!customPacks.length&&<p className="vn-explanation">{t('customNoneInstalled')}</p>}
      {customPacks.map(pack=><div className="vn-custom-item" key={pack.id}><span>{pack.name} <small>({pack.characters.length} chars · {pack.scenes.length} scenes)</small></span><button type="button" disabled={busy} onClick={()=>handleDelete(pack)}>{t('customDeleteBtn')}</button></div>)}
    </div>
  </fieldset>;
}

function Appearance({preferences,locale,customPacks,onPacksUpdated,onChange}){
  const t=(key,vars)=>translate(locale,key,vars);
  const characters=buildCharacterRegistry(customPacks);
  const allScenes=buildSceneList(customPacks);
  const [search,setSearch]=useState('');const [group,setGroup]=useState('all');
  const hasSelectableCharacters=gameResources||Object.values(characters).some(c=>c.custom);
  const selectableEntries=Object.entries(characters).filter(([key,ch])=>key==='none'||gameResources||ch.custom);
  const scenes=allScenes.filter(scene=>{
    if(group==='scene'&&scene.group!=='场景')return false;
    if(group==='other'&&scene.group!=='其他背景')return false;
    if(group==='custom'&&scene.group!=='自定义')return false;
    return `${scene.label} ${scene.source}`.toLowerCase().includes(search.toLowerCase());
  });
  const activeScene=sceneFor(preferences.scene,allScenes);
  return <div className="vn-appearance">
    <p className="vn-explanation">{t('appearanceIntro')}</p>
    {!gameResources&&<p className="vn-explanation">{t('demoModeHint')}</p>}
    <div className="vn-character-selects">{[['left',t('leftCharacter')],['right',t('rightCharacter')]].map(([side,label])=><fieldset key={side}><legend>{label}</legend><div className="vn-character-cards">{selectableEntries.map(([key,character])=><button type="button" className="vn-character-card" aria-pressed={preferences[side]===key} key={key} onClick={()=>onChange({[side]:key})}>{character.normal?<img src={spriteSrc(character,'normal')} alt=""/>:<span className="vn-none-character" aria-hidden="true">∅</span>}<strong>{key==='none'?t('none'):character.name}</strong></button>)}</div></fieldset>)}</div>
    <fieldset><legend>{t('personaSection')}</legend><label className="vn-check"><input type="checkbox" disabled={!hasSelectableCharacters} checked={preferences.persona} onChange={event=>onChange({persona:event.target.checked})}/>{t('personaToggle')}</label><p className="vn-explanation">{t('personaHint')}</p></fieldset>
    <fieldset><legend>{t('scenesSection')}</legend><div className="vn-scene-toolbar"><input type="search" aria-label={t('sceneSearchAria')} placeholder={t('sceneSearchPlaceholder')} value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label={t('sceneGroupAria')} value={group} onChange={e=>setGroup(e.target.value)}><option value="all">{t('groupAll')}</option><option value="scene">{t('groupScene')}</option><option value="other">{t('groupOther')}</option><option value="custom">{t('groupCustom')}</option></select></div><p className="vn-explanation">{t('sceneCount',{current:activeScene.label,total:allScenes.length,shown:scenes.length})}</p><div className="vn-scene-grid">{scenes.map(scene=><button type="button" key={scene.id} className="vn-scene-card" aria-pressed={preferences.scene===scene.id} aria-label={scene.label+' '+scene.source} onClick={()=>onChange({scene:scene.id})}><img src={sceneSrc(scene)} alt="" loading="lazy" decoding="async"/><strong>{scene.label}</strong><small>{scene.source.slice(3)}</small></button>)}</div>{!scenes.length&&<p className="vn-explanation">{t('sceneEmpty')}</p>}</fieldset>
    <fieldset><legend>{t('motionSection')}</legend>
    <label className="vn-check"><input type="checkbox" checked={preferences.motion} onChange={e=>onChange({motion:e.target.checked})}/>{t('motionToggle')}</label>
    <label className="vn-check"><input type="checkbox" checked={preferences.showPortrait} onChange={e=>onChange({showPortrait:e.target.checked})}/>{t('portraitToggle')}</label>
    <label className="vn-check"><input type="checkbox" checked={preferences.textShadow} onChange={e=>onChange({textShadow:e.target.checked})}/>{t('textShadowToggle')}</label>
    <label className="vn-locale-row"><span>{t('languageLabel')}</span><select value={preferences.locale??'auto'} onChange={e=>onChange({locale:e.target.value})}>{SUPPORTED_LOCALES.map(code=><option key={code} value={code}>{LOCALE_LABELS[code]}</option>)}</select></label>
    </fieldset>
    <CustomPackStudio locale={locale} customPacks={customPacks} onPacksUpdated={onPacksUpdated}/>
  </div>;
}

function Modal({panel,preferences,locale,customPacks,onPacksUpdated,sessions,current,close,update,openSession,newSession}){
  const t=(key,vars)=>translate(locale,key,vars);
  const allScenes=buildSceneList(customPacks);
  const activeScene=sceneFor(preferences.scene,allScenes);
  const ref=useRef(null);
  useEffect(()=>{
    const previous=document.activeElement;const root=ref.current;if(!root)return;
    root.querySelector('button')?.focus({preventScroll:true});
    const key=e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
      if(e.key==='Tab'){
        const nodes=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length);
        if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];
        if(e.shiftKey&&(document.activeElement===first||!root.contains(document.activeElement))){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    };
    document.addEventListener('keydown',key,true);return()=>{document.removeEventListener('keydown',key,true);if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true});};
  },[panel]);
  const list=Object.values(sessions.byId??{}).filter(item=>item&&typeof item.id==='string'||item&&typeof item.sessionId==='string');
  return createPortal(<div className="vn-modal-mask" data-neko-modal="" onPointerDown={e=>{if(e.target===e.currentTarget)close();}}><section className="vn-modal" role="dialog" aria-modal="true" aria-labelledby="vn-modal-title" ref={ref}>
    <header><h2 id="vn-modal-title">{panel==='sessions'?t('modalSessions'):t('modalAppearance')}</h2><button type="button" aria-label={t('close')} className="vn-close" onClick={close}>×</button></header>
    <div className="vn-modal-content">{panel==='sessions'?<><p className="vn-explanation">{t('sessionsHint')}</p><div className="vn-saves"><button type="button" className="vn-save-card vn-save-new" onClick={()=>{newSession();close();}}><span>＋</span><strong>{t('newChat')}</strong><small>{t('returnHome')}</small></button>{list.map(item=>{const id=item.id??item.sessionId;return <button type="button" key={id} className="vn-save-card" aria-current={id===current?'true':undefined} onClick={()=>{openSession(id);close();}}><div className="vn-save-preview" style={{backgroundImage:`url('${sceneSrc(activeScene)}')`}}/><strong>{item.displayTitle||item.title||item.name||t('unnamedChat')}</strong><small>{item.running?t('running'):t('resumeChat')}</small></button>;})}</div></>:<Appearance preferences={preferences} locale={locale} customPacks={customPacks} onPacksUpdated={onPacksUpdated} onChange={update}/>}</div>
  </section></div>,document.body);
}

function NativeActions({useUI,openPanel,toggleEnabled}){
  const ui=useUI(s=>s);
  const locale=resolveLocale(ui.preferences.locale,typeof navigator!=='undefined'?navigator.language:'');
  const t=key=>translate(locale,key);
  return <div className="vn-native-actions" data-neko-actions="">
    <GameButton icon="clock" label={t('actionSessions')} onClick={()=>openPanel('sessions')}/>
    <GameButton icon="paw" label={t('actionAppearance')} onClick={()=>openPanel('characters')}/>
    <GameButton icon="hide" label={ui.preferences.enabled?t('actionRestoreNative'):t('actionEnableTheme')} onClick={toggleEnabled}/>
  </div>;
}

function Stage({useUI,useMood,useSessions,usePanelInfo,updatePreferences,setCustomPacks,openPanel,closePanel,toggleLeft,toggleRight,openSession,newSession}){
  const ui=useUI(s=>s);const moodState=useMood(s=>s);const sessions=useSessions(s=>s);const current=currentSession(sessions);const preferences=ui.preferences;const mood=MOODS[moodState.mood]??MOODS.idle;
  const locale=resolveLocale(preferences.locale,typeof navigator!=='undefined'?navigator.language:'');
  const t=key=>translate(locale,key);
  const characters=buildCharacterRegistry(ui.customPacks);
  const allScenes=buildSceneList(ui.customPacks);
  const panel=usePanelInfo(state=>state.activePanelId);const sceneVisible=!['plugins','schedules'].includes(panel);
  const role=roleForSelection(preferences.left,preferences.right,preferences.persona,characters);
  const busy=['thinking','working','speaking','waiting','approval'].includes(moodState.mood);
  const [binding,setBinding]=useState('pending');const [musicMount,setMusicMount]=useState(null);
  const selection=useRef(null),remeasure=useRef(()=>{});
  selection.current={left:preferences.left,right:preferences.right,expression:mood.expression,showPortrait:preferences.showPortrait,characters};
  const stage=useRef(null);const [mount,setMount]=useState(null);const [room,setRoom]=useState({left:0,top:0,width:0,height:0,footer:180,spriteHeight:0,leftX:40,rightX:800,composerLeft:40,composerRight:40,composerTop:640,leftOpen:false,rightOpen:false});
  useEffect(()=>{
    fetch('/nekojishi-ui/custom-packs').then(r=>r.ok?r.json():null).then(data=>{if(data?.packs)setCustomPacks(data.packs);}).catch(()=>{});
  },[]);
  useEffect(()=>{if(busy)return;const controller=new AbortController();setBinding('pending');fetch('/nekojishi-ui/persona',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:current??null,left:preferences.left,right:preferences.right,enabled:preferences.persona}),signal:controller.signal}).then(response=>{if(!response.ok)throw Error('Role binding unavailable');return response.json();}).then(()=>setBinding('ready')).catch(error=>{if(error.name!=='AbortError')setBinding('error');});return()=>controller.abort();},[current,preferences.left,preferences.right,preferences.persona,busy,ui.customPacks]);
  useEffect(()=>{remeasure.current();},[preferences.left,preferences.right,preferences.showPortrait,preferences.persona,mood.expression,panel,ui.customPacks]);
  useEffect(()=>{
    const sidebar=document.querySelector('[data-neko-sidebar]');if(!sidebar)return;const anchor=document.createElement('div');anchor.dataset.nekoMusicMount='';
    const place=()=>{if(anchor.isConnected)return;const buttons=[...sidebar.querySelectorAll('button[aria-label]')].filter(button=>/^(新建会话|新建对话|New session|New conversation|New chat)$/i.test(button.getAttribute('aria-label')));const button=buttons.at(-1);if(!button)return;
      const row=button.closest('[class*="newSessionRow"]')??button.parentElement?.parentElement;
      if(row&&row.parentElement&&sidebar.contains(row))row.after(anchor);else button.after(anchor);
      setMusicMount(anchor);};
    place();const observer=new MutationObserver(place);observer.observe(sidebar,{childList:true,subtree:true});return()=>{observer.disconnect();anchor.remove();};
  },[]);
  useLayoutEffect(()=>{
    const root=stage.current;const layer=root?.closest('[data-shell-overlay]');const frame=layer?.parentElement;
    if(!root||!frame)return;
    const center=frame.children[1];const sidebar=frame.children[0];if(!(center instanceof HTMLElement))return;
    frame.dataset.nekoFrame='';center.dataset.nekoCenter='';setMount(center);if(sidebar instanceof HTMLElement)sidebar.dataset.nekoSidebar='';
    let animation=0,seat,disposed=false;const tagged=new Set();
    const measure=()=>{
      animation=0;if(disposed)return;const rect=center.getBoundingClientRect();const frameRect=frame.getBoundingClientRect();
      const nextSeat=center.querySelector('[data-composer-seat]');if(nextSeat!==seat){if(seat)observer.unobserve(seat);seat=nextSeat;if(seat)observer.observe(seat);}
      const footer=seat?.querySelector('[data-question-key]')?180:seat?.getBoundingClientRect().height??180;
      const card=center.querySelector('[data-composer-card]')?.getBoundingClientRect();
      const portrait=center.querySelector('.vn-status');const g=geometry(rect.width,card?{left:card.left-rect.left,width:card.width,top:card.top-rect.top}:{top:rect.height-footer},{...selection.current,height:rect.height,portraitWidth:portrait?.offsetWidth??150});
      const next={left:rect.left-frameRect.left,top:rect.top-frameRect.top,width:rect.width,height:rect.height,footer,spriteHeight:g.character,leftX:g.leftX,rightX:g.rightX,composerLeft:g.composerLeft,composerRight:g.composerRight,composerTop:g.composerTop,leftOpen:!frame.hasAttribute('data-sidebar-collapsed'),rightOpen:!frame.hasAttribute('data-rightbar-collapsed')};
      setRoom(old=>Object.keys(next).every(k=>old[k]===next[k])?old:next);
      center.style.setProperty('--vn-safe-side',`${g.safe}px`);
      center.style.setProperty('--vn-flow-width',`${Math.max(240,g.flowWidth)}px`);center.style.setProperty('--vn-flow-offset',`${g.flowOffset}px`);
      const nativeColumn=center.querySelector('[data-conversation-content]');if(nativeColumn){nativeColumn.dataset.nekoContent='';tagged.add(nativeColumn);}
    };
    const schedule=()=>{if(!animation)animation=requestAnimationFrame(measure);};
    remeasure.current=schedule;
    const observer=new ResizeObserver(schedule);observer.observe(center);
    const attributes=new MutationObserver(schedule);attributes.observe(frame,{attributes:true,attributeFilter:['data-sidebar-collapsed','data-rightbar-collapsed','data-rightbar-fullscreen','style']});
    const children=new MutationObserver(records=>{
      if(records.some(record=>[...record.addedNodes].some(node=>node instanceof Element&&(node.matches('[data-composer-seat],[data-conversation-content]')||node.querySelector('[data-composer-seat],[data-conversation-content]')))||[...record.removedNodes].some(node=>node===seat||node instanceof Element&&seat&&node.contains(seat))))schedule();
    });children.observe(center,{childList:true,subtree:true});
    measure();
    if(!frame.hasAttribute('data-sidebar-collapsed'))toggleLeft();
    return()=>{disposed=true;remeasure.current=()=>{};cancelAnimationFrame(animation);observer.disconnect();attributes.disconnect();children.disconnect();delete frame.dataset.nekoFrame;delete center.dataset.nekoCenter;for(const property of ['--vn-safe-side','--vn-flow-width','--vn-flow-offset'])center.style.removeProperty(property);if(sidebar instanceof HTMLElement)delete sidebar.dataset.nekoSidebar;for(const node of tagged)delete node.dataset.nekoContent;};
  },[]);
  useEffect(()=>{
    const html=document.documentElement;const oldScene=html.style.getPropertyValue('--vn-scene');const old={enabled:html.getAttribute('data-neko-enabled'),scene:html.getAttribute('data-neko-scene'),motion:html.getAttribute('data-neko-motion'),shadow:html.getAttribute('data-neko-shadow')};
    const activeScene=sceneFor(preferences.scene,allScenes);
    html.setAttribute('data-neko-enabled',String(preferences.enabled));html.setAttribute('data-neko-scene',preferences.scene);html.setAttribute('data-neko-motion',String(preferences.motion));html.setAttribute('data-neko-shadow',String(preferences.textShadow));
    html.style.setProperty('--vn-scene',`url("${sceneSrc(activeScene)}")`);
    return()=>{if(oldScene)html.style.setProperty('--vn-scene',oldScene);else html.style.removeProperty('--vn-scene');for(const [key,value] of Object.entries(old)){const name='data-neko-'+key;if(value===null)html.removeAttribute(name);else html.setAttribute(name,value);}};
  },[preferences.enabled,preferences.scene,preferences.motion,preferences.textShadow,ui.customPacks]);
  const left=characters[preferences.left],right=characters[preferences.right];
  const portraitRole=preferences.right!=='none'?preferences.right:preferences.left;
  const portraitCharacter=characters[portraitRole];
  return <div className="vn-shell" ref={stage} data-neko-shell="" data-mood={moodState.mood} data-enabled={preferences.enabled} data-persona-status={binding} data-role={role??'none'}>
    {musicMount&&createPortal(<MusicPlayer locale={locale}/>,musicMount)}
    {preferences.enabled&&<>{mount&&createPortal(<div className="vn-stage" data-neko-stage="" data-mood={moodState.mood} data-scene-visible={sceneVisible} data-compact={room.width<620} style={{'--vn-footer':`${room.footer}px`,'--vn-sprite-height':`${room.spriteHeight}px`,'--vn-left-x':`${room.leftX}px`,'--vn-right-x':`${room.rightX}px`,'--vn-composer-left':`${room.composerLeft}px`,'--vn-composer-right':`${room.composerRight}px`,'--vn-composer-bottom':`${Math.max(0,room.height-room.composerTop)}px`}}>
      <div className="vn-vignette"/>
      {sceneVisible&&preferences.left!=='none'&&left&&<img className="vn-character vn-character-left" data-neko-character="left" src={spriteSrc(left,mood.expression)} alt={left.name} draggable="false"/>}
      {sceneVisible&&preferences.right!=='none'&&right&&<img className="vn-character vn-character-right" data-neko-character="right" src={spriteSrc(right,mood.expression)} alt={right.name} draggable="false"/>}
      {sceneVisible&&preferences.showPortrait&&portraitRole!=='none'&&portraitCharacter&&<div className="vn-status" role="status" aria-live="polite"><img src={portraitSrc(portraitRole,portraitCharacter,mood.portrait)} alt=""/><span><strong>{portraitCharacter.name}</strong><small>{moodLabel(locale,moodState.mood)}</small>{role&&characters[role]&&<small className="vn-role-label">{t('roleLabelPrefix')}{characters[role].name}</small>}</span></div>}
      {sceneVisible&&!current&&<div className="vn-main-title"><img src={asset('logo.png')} alt="Agent Novel"/></div>}
    </div>,mount)}
    <div className="vn-side-toggle vn-side-toggle-left"><GameButton icon="clock" label={room.leftOpen?t('toggleLeftOpen'):t('toggleLeftClosed')} aria-expanded={room.leftOpen} onClick={toggleLeft}/></div>
    <div className="vn-side-toggle vn-side-toggle-right"><GameButton icon="paper" label={room.rightOpen?t('toggleRightOpen'):t('toggleRightClosed')} aria-expanded={room.rightOpen} onClick={toggleRight} disabled={!current}/></div></>}
    {ui.notice&&<div className="vn-notice" role="alert">{ui.notice}</div>}
    {ui.panel&&<Modal panel={ui.panel} preferences={preferences} locale={locale} customPacks={ui.customPacks} onPacksUpdated={setCustomPacks} sessions={sessions} current={current} close={closePanel} update={updatePreferences} openSession={openSession} newSession={newSession}/>}
  </div>;
}

export async function apply(ctx){
  const ready=await fetch('/nekojishi-assets/manifest.json').then(response=>response.ok).catch(()=>false);
  if(!ready){console.warn('Nekojishi resources are not imported; leaving the native interface unchanged.');return;}
  const ui=makeUI(),mood=makeMood(ctx);ctx.effect(()=>()=>mood.dispose(),'nekojishi: state');
  ctx.effect(()=>{
    let dispose=()=>{},enabled;
    const sync=()=>{const next=ui.getSnapshot().preferences.enabled;if(enabled===next)return;enabled=next;dispose();dispose=()=>{};
      if(next){const values={
        '--dsw-alias-bg-base':'transparent','--dsw-specific-sidebar-fill':'transparent',
        '--dsw-alias-bg-layer-1':'#1b2330df','--dsw-alias-bg-layer-2':'#202837ef','--dsw-alias-bg-module-platform':'#18212cdd',
        '--dsw-alias-button-elevated-fill':'#273446df','--dsw-alias-button-floating-fill':'#273446df','--dsw-alias-button-floating-hover':'#34475cf0',
        '--dsw-alias-label-primary':'#f4f2ed','--dsw-alias-label-primary-dimmed':'#e7e3db','--dsw-alias-label-secondary':'#d8d4cc','--dsw-alias-label-tertiary':'#c3beb4','--dsw-alias-label-caption':'#b8b3aa','--dsw-alias-menu-icon':'#e4dfd5',
        '--dsw-specific-bubble':'#10151d66','--dsw-specific-menu':'#20252ff5','--dsw-menu-surface-fill':'#20252ff5','--dsw-alias-menu-group-header-fill':'#252a35f5',
        '--dsw-specific-sidebar-nav-item-active':'#ffffff14','--dsw-specific-sidebar-nav-item-hover':'#ffffff0c',
        '--dsw-alias-markdown-code-block':'#171c25ed','--dsw-alias-markdown-code-block-banner':'#252a33ed',
      };dispose=ctx.theme.overrideTokens(ID,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{light:v,dark:v}])));}
    };const off=ui.subscribe(sync);sync();return()=>{off();dispose();};
  },'nekojishi: reversible theme tokens');
  ctx.effect(()=>{const style=document.createElement('style');style.dataset.plugin=ID;style.textContent=__NEKO_CSS__;document.head.appendChild(style);return()=>style.remove();},'nekojishi: styles');
  const common=()=>({hooks:{uI:ui},openPanel:ui.panel,toggleEnabled:()=>ui.preferences({enabled:!ui.getSnapshot().preferences.enabled})});
  ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:'nekojishi-stage',order:10,inject:()=>({hooks:{uI:ui,mood},
    updatePreferences:ui.preferences,setCustomPacks:ui.setCustomPacks,openPanel:ui.panel,closePanel:()=>ui.panel(null),
    toggleLeft:()=>ctx.layout?.toggleSidebar?.(),
    toggleRight:()=>{try{ctx.sidebarRight?.toggleExpanded?.();}catch(error){const loc=resolveLocale(ui.getSnapshot().preferences.locale,typeof navigator!=='undefined'?navigator.language:'');ui.notice(translate(loc,'rightBarNotReady'));console.warn('Resource sidebar is not ready',error);}},
    openSession:id=>ctx.uiWorkspace?.openSession?.(id),newSession:()=>ctx.uiWorkspace?.startSession?.(),
  })},Stage));
  ctx.slots.inject('conversation.input.right',()=>ctx.slots.register({name:'conversation.input.right',id:'nekojishi-controls',order:100,inject:common},NativeActions));
}
