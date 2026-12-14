import React,{useEffect,useRef,useState} from 'react';
import builtin from './music.json';
import {formatTime,parsePlaylist,musicReadAll,musicSave} from './music-state.mjs';
import {translate} from './i18n.mjs';

const baseTracks=builtin.map(track=>({...track,name:track.source.slice(6),url:'/nekojishi-assets/'+encodeURIComponent(track.file)}));
function savedMusic(){try{return JSON.parse(localStorage.getItem('dsh.nekojishi.music.v1')??'{}');}catch{return {};}}

export function MusicPlayer({locale='zh-CN'}){
 const t=(key,vars)=>translate(locale,key,vars);
 const builtInLabel=builtin[0]?.credit?t('musicBuiltInDemo'):t('musicBuiltInGame');
 const [tracks,setTracks]=useState(baseTracks),[playlists,setPlaylists]=useState([]),[playlist,setPlaylist]=useState('original');
 const [current,setCurrent]=useState(()=>savedMusic().current??'Title'),[playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[volume,setVolume]=useState(()=>Number.isFinite(savedMusic().volume)?Math.max(0,Math.min(1,savedMusic().volume)):.35),[shuffle,setShuffle]=useState(false),[expanded,setExpanded]=useState(false),[notice,setNotice]=useState('');
 const audio=useRef(null),picker=useRef(null),wantPlay=useRef(false);const [loading,setLoading]=useState(true);
 const list=playlist==='original'?baseTracks:playlist==='all'?tracks:(playlists.find(item=>item.id===playlist)?.trackIds??[]).map(id=>tracks.find(track=>track.id===id)).filter(Boolean);
 const track=tracks.find(item=>item.id===current)??baseTracks[0];
 useEffect(()=>{let active=true;Promise.all([musicReadAll('tracks'),musicReadAll('playlists')]).then(([saved,savedLists])=>{if(active){setTracks([...baseTracks,...saved]);setPlaylists(savedLists);}}).catch(()=>{if(active)setNotice(t('musicDbError'));});return()=>{active=false;audio.current?.pause();};},[]);
 useEffect(()=>{
  const element=audio.current;if(!element)return;let url,disposed=false;const controller=new AbortController();element.pause();setLoading(true);setTime(0);setDuration(0);
  // The desktop proxy deliberately strips Content-Length. A selected-song Blob
  // gives Chromium finite duration and accurate seeking under dsh-app:// too.
  const load=async()=>{let blob=track.blob;if(!blob){const response=await fetch(track.url,{signal:controller.signal});if(!response.ok)throw Error('Track unreadable');blob=await response.blob();}if(disposed)return;url=URL.createObjectURL(blob);element.src=url;element.load();setLoading(false);if(wantPlay.current)void element.play().catch(()=>{setPlaying(false);setNotice(t('musicClickToPlay'));});};
  void load().catch(error=>{if(!disposed&&error.name!=='AbortError'){setLoading(false);setNotice(t('musicLoadError'));}});
  return()=>{disposed=true;controller.abort();if(url)URL.revokeObjectURL(url);};
 },[track.id]);
 useEffect(()=>{if(audio.current)audio.current.volume=volume;},[volume]);
 useEffect(()=>{try{localStorage.setItem('dsh.nekojishi.music.v1',JSON.stringify({current,volume}));}catch{}},[current,volume]);
 const choose=id=>{wantPlay.current=true;if(id===current){if(!loading)void audio.current.play().catch(()=>setNotice(t('musicCannotPlay')));}else setCurrent(id);};
 const next=direction=>{if(!list.length)return;const index=list.findIndex(item=>item.id===current);const target=shuffle?Math.floor(Math.random()*list.length):(index+direction+list.length)%list.length;choose(list[target].id);};
 const toggle=()=>{if(!audio.current)return;if(loading){wantPlay.current=!wantPlay.current;setNotice(wantPlay.current?t('musicLoading'):'');return;}if(playing){wantPlay.current=false;audio.current.pause();}else{wantPlay.current=true;void audio.current.play().catch(()=>setNotice(t('musicCannotPlay')));}};
 const importFiles=async event=>{
  const files=[...event.target.files];event.target.value='';if(!files.length)return;
  try{
   const songs=files.filter(file=>!/\.(m3u8?|pls|json)$/i.test(file.name)&&(file.type.startsWith('audio/')||/\.(mp3|ogg|wav|m4a|flac|aac|opus)$/i.test(file.name))).map(file=>({id:`local-${file.size}-${file.lastModified}-${file.name}`,title:file.name.replace(/\.[^.]+$/,''),name:file.name,blob:file}));
   if(songs.length)await musicSave('tracks',songs);const merged=[...tracks];for(const song of songs){const index=merged.findIndex(item=>item.id===song.id);if(index>=0)merged[index]=song;else merged.push(song);}setTracks(merged);
   const additions=[];let missing=[];
   for(const file of files.filter(file=>/\.(m3u8?|pls|json)$/i.test(file.name))){const parsed=parsePlaylist(await file.text(),file.name,merged);additions.push(parsed);missing.push(...parsed.missing);}
   if(songs.length&&!additions.length)additions.push({id:'import-'+Date.now(),name:t('musicImportedName'),trackIds:songs.map(song=>song.id),missing:[]});
   if(additions.length){await musicSave('playlists',additions);setPlaylists(previous=>[...previous,...additions]);setPlaylist(additions[0].id);}
   setNotice(missing.length?t('musicImportMissing',{count:missing.length}):t('musicImportDone',{songs:songs.length,lists:additions.length}));setExpanded(true);
  }catch(error){setNotice(t('musicImportFail',{error:error.message}));}
 };
 return <section className="vn-music" aria-label={t('musicPlayerAria')} data-neko-music="">
  <audio ref={audio} preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>next(1)} onTimeUpdate={event=>setTime(event.currentTarget.currentTime)} onDurationChange={event=>setDuration(Number.isFinite(event.currentTarget.duration)?event.currentTarget.duration:0)} onError={()=>{setPlaying(false);setNotice(t('musicLoadError'));}}/>
  <div className="vn-music-heading"><span aria-hidden="true">♫</span><div><strong title={track.title}>{track.title}</strong><small>{track.credit??(track.source?t('musicSourceGame'):t('musicSourceLocal'))}</small></div><button type="button" aria-label={expanded?t('musicCollapse'):t('musicExpand')} onClick={()=>setExpanded(value=>!value)}>☷</button></div>
  <input type="range" aria-label={t('musicSeekAria')} min="0" max={duration||1} step=".1" value={Math.min(time,duration||0)} disabled={!duration} onChange={event=>{audio.current.currentTime=Number(event.target.value);setTime(Number(event.target.value));}}/>
  <div className="vn-music-time"><span>{formatTime(time)}</span><span>{formatTime(duration)}</span></div>
  <div className="vn-music-controls"><button type="button" aria-label={t('musicPrev')} onClick={()=>next(-1)}>◀</button><button type="button" aria-label={playing?t('musicPause'):t('musicPlay')} onClick={toggle}>{playing?'Ⅱ':'▶'}</button><button type="button" aria-label={t('musicNext')} onClick={()=>next(1)}>▶</button><button type="button" aria-label={t('musicShuffle')} aria-pressed={shuffle} onClick={()=>setShuffle(value=>!value)}>⇄</button><button type="button" aria-label={t('musicImport')} onClick={()=>picker.current.click()}>＋</button></div>
  <label className="vn-music-volume"><span>{t('musicVolume')}</span><input type="range" aria-label={t('musicVolumeAria')} min="0" max="1" step=".01" value={volume} onChange={event=>setVolume(Number(event.target.value))}/><span>{Math.round(volume*100)}%</span></label>
  <input ref={picker} type="file" multiple accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac,.aac,.opus,.m3u,.m3u8,.pls,.json" hidden onChange={importFiles} aria-label={t('musicPickFilesAria')}/>
  {expanded&&<div className="vn-music-library"><select aria-label={t('musicPlaylistAria')} value={playlist} onChange={event=>setPlaylist(event.target.value)}><option value="original">{builtInLabel} · {baseTracks.length} {t('musicTracksUnit')}</option><option value="all">{t('musicAllTracks')} · {tracks.length} {t('musicTracksUnit')}</option>{playlists.map(item=><option key={item.id} value={item.id}>{item.name} · {item.trackIds.length} {t('musicTracksUnit')}</option>)}</select><div className="vn-music-tracks">{list.map(item=><button type="button" key={item.id} aria-current={current===item.id?'true':undefined} onClick={()=>choose(item.id)}>{item.title}</button>)}{!list.length&&<p>{t('musicEmptyList')}</p>}</div></div>}
  {notice&&<p className="vn-music-notice" role="status">{notice}</p>}
 </section>;
}
