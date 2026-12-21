'use client'

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import Image from 'next/image'
import RayLink from '@/components/RayLink'
import { BrandMark } from '@/components/Brand'
import { ibadanChapters, ibadanSources } from '@/data/ibadan'
import { acts, chapterFor, chapters, historicalSource, hrefFor, type Chapter, type Pose } from './edition'
import { shots } from './story'
import type { mountFolds } from './director'
import './folds.css'

type World = ReturnType<typeof mountFolds>
type Mode = 'loading' | 'live' | 'still'
const older = new Map(ibadanChapters.map(chapter => [chapter.id,chapter]))
const records = new Map<string,(typeof ibadanSources)[number]>(ibadanSources.map(source => [source.id,source]))
const folio = (n:number) => String(n).padStart(2,'0')
const mapoActions = ['See the completed hall','Bring the cloth forward','Align the pillars','Turn the hem','Walk the veranda','Look over the roofs','Next chapter']
const mapoDates = ['14 July 1925','October 1929','Mid-century onward','Mid-century onward','Three object records','The veranda','The city below']

function Evidence({chapter}:{chapter:Chapter}) {
  const original=older.get(chapter.id)
  const claims=[...chapter.historicalClaims,...(chapter.supplementalClaims??[])]
  const sources=Array.from(new Set([...chapter.sourceIds,...claims.flatMap(claim=>claim.sourceIds)]))
  const retained=Array.from(new Set(original?.historicalClaims.flatMap(claim=>claim.sourceIds)??[]))
  return <div className="ib-evidence">
    <div className="ib-kicker">Evidence / {chapter.evidenceLabel}</div>
    <p>{chapter.readerCopy}</p>
    {original && <details><summary>Read the longer account</summary><p>{original.text}</p>{original.uncertainties.map(note=><p key={note}>{note}</p>)}</details>}
    <ol className="ib-claims">
      {claims.map((claim,index)=><li key={index}>
        <small>{claim.evidenceStatus}</small>
        <p>{claim.text} {' '} {claim.sourceIds.map(id=><a key={id} href={'#ib-source-'+chapter.id+'-'+id}>[{id}] </a>)}</p>
      </li>)}
    </ol>
    <details open={chapter.id==='mapo'}>
      <summary>Source records ({sources.length+retained.length})</summary>
      <ul className="ib-records">
        {sources.map(id=>{
          const item=historicalSource.get(id)
          return item&&<li key={id} id={'ib-source-'+chapter.id+'-'+id}><a href={item.url} target="_blank" rel="noreferrer">{id} / {item.title}</a><p>{item.note}</p></li>
        })}
        {retained.map(id=>{
          const item=records.get(id)
          return item&&<li key={id}><a href={item.urls[0]} target="_blank" rel="noreferrer">{id} / {item.title}</a><p>{item.consultation}</p></li>
        })}
      </ul>
    </details>
  </div>
}

const signalLayers = [
  ['01 / Studio camera', 'A programme begins in a studio. Someone chooses what the camera records.'],
  ['02 / Broadcast control', 'A feed is selected before it is sent. The illustration is about decision-making, not the exact layout of the 1959 station.'],
  ['03 / Household receiver', 'The picture arrives far from the people who made the programme. WNTV first broadcast on 31 October 1959.'],
] as const
const findSignal = (progress:number) => Math.min(2,Math.floor(progress*3))

export default function Folds({initialChapter,initialRead=false,timeline=false}:{initialChapter?:string;initialRead?:boolean;timeline?:boolean}){
  const initial:Pose={chapter:initialChapter??'cover',index:0}
  const [pose,setPose]=useState<Pose>(initial)
  const [reading,setReading]=useState(initialRead)
  const [mode,setMode]=useState<Mode>('loading')
  const [reduced,setReduced]=useState(false)
  const [retry,setRetry]=useState(0)
  const [joining,setJoining]=useState(false)
  const [grip,setGrip]=useState(0)
  const [signal,setSignal]=useState<number|null>(null)
  const chronology=useRef<HTMLDivElement>(null)
  const current=useRef(initial), intent=useRef(initial), world=useRef<World|null>(null)
  const canvas=useRef<HTMLDivElement>(null), panel=useRef<HTMLDialogElement>(null)
  const returnFocus=useRef<HTMLElement|null>(null), gesture=useRef<{x:number;y:number;id:number;started:boolean}|null>(null)
  const pushToken=useRef(0)
  const c=chapterFor(pose.chapter)
  const act=c?acts.find(item=>item.id===c.act):undefined
  const atCover=!c, coverLifted=atCover&&pose.index===1
  const last=c?pose.index===c.states.length-1:false
  const nextId=c?.nextId??undefined
  const stageStill='/ibadan/folds/'+pose.chapter+'-'+pose.index+'.webp'
  useEffect(()=>{
    if(!timeline||!chronology.current||atCover)return
    const rail=chronology.current
    const item=rail.querySelector<HTMLElement>('[aria-current=step]')
    if(item){
      const left=item.getBoundingClientRect().left-rail.getBoundingClientRect().left
      rail.scrollLeft+=left-(rail.clientWidth-item.clientWidth)/2
    }
  },[timeline,atCover,pose.chapter])
  function signalAt(value:number){
    setSignal(value)
    world.current?.setSignal(value)
  }
  function endSignal(){
    setSignal(null)
    world.current?.setSignal(null)
  }

  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setReduced(mq.matches)
    sync();mq.addEventListener('change',sync)
    return ()=>mq.removeEventListener('change',sync)
  },[])
  useEffect(()=>{
    let cancelled=false
    const lowData=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData
    if(lowData&&!retry){setMode('still');return}
    setMode('loading')
    import('./director').then(({mountFolds})=>{
      if(cancelled||!canvas.current)return
      const target=canvas.current
      const instance=mountFolds(target,()=>{
        if(!cancelled){world.current=null;instance.destroy();setMode('still');setJoining(false)}
      })
      world.current=instance
      instance.go(current.current,()=>{if(!cancelled)setMode('live')},true)
    }).catch(()=>{
      world.current?.destroy();world.current=null
      if(canvas.current)canvas.current.replaceChildren()
      if(!cancelled)setMode('still')
    })
    return ()=>{cancelled=true;world.current?.destroy();world.current=null}
  },[retry])
  useEffect(()=>{world.current?.pause(reading)},[reading,mode])
  useEffect(()=>{
    const node=panel.current
    if(!node)return
    if(reading&&!node.open)node.showModal()
    if(!reading&&node.open){node.close();returnFocus.current?.focus()}
  },[reading])
  useEffect(()=>{
    if(!reading)return
    const frame=requestAnimationFrame(()=>{
      const target=document.getElementById(c?'ib-folio-'+c.id:'ib-book')
      target?.focus({preventScroll:true})
      target?.scrollIntoView({block:'nearest'})
    })
    return ()=>cancelAnimationFrame(frame)
  },[reading,c])
  useEffect(()=>{
    const pop=()=>{
      const p=new URLSearchParams(location.search)
      const chapter=chapterFor(p.get('chapter')??undefined)?.id??'cover'
      const index=Number(history.state?.ibPose??0)
      const max=chapterFor(chapter)?.states.length??2
      const next={chapter,index:Number.isInteger(index)&&index>=0&&index<max?index:0}
      ++pushToken.current
      setJoining(false);setGrip(0);setSignal(null);intent.current=next;current.current=next
      world.current?.go(next,()=>{},true);setPose(next);setReading(p.get('view')==='read')
    }
    window.addEventListener('popstate',pop)
    return ()=>window.removeEventListener('popstate',pop)
  },[])
  function urlFor(p:Pose, book:boolean, push:boolean) {
    const url=new URL(location.href)
    if(p.chapter==='cover')url.searchParams.delete('chapter')
    else url.searchParams.set('chapter',p.chapter)
    if(book)url.searchParams.set('view','read')
    else url.searchParams.delete('view')
    window.history[push?'pushState':'replaceState']({...history.state,ibPose:p.index},'',url)
  }
  function go(chapter:string,index=0,book=false,instant=false){
    const target={chapter,index}
    const token=++pushToken.current
    const chapterChange=chapter!==current.current.chapter
    intent.current=target
    setGrip(0);setSignal(null);setJoining(!instant&&mode==='live'&&!reduced)
    const commit=()=>{
      if(pushToken.current!==token)return
      current.current=target;setPose(target);setReading(book);setJoining(false)
      urlFor(target,book,chapterChange)
    }
    if(world.current)world.current.go(target,commit,instant)
    else commit()
  }
  function book(next:boolean){
    if(next)returnFocus.current=document.activeElement as HTMLElement|null
    setReading(next);urlFor(current.current,next,false)
  }
  function coverAction(){go(coverLifted?'origins':'cover',coverLifted?0:1)}
  function next(){
    const selected=chapterFor(intent.current.chapter)
    const state=intent.current.index
    if(!selected){coverAction();return}
    if(state<selected.states.length-1)go(selected.id,state+1)
    else if(selected.nextId)go(selected.nextId)
    else book(true)
  }
  function pointerDown(e:PointerEvent<HTMLButtonElement>){
    if(e.button!==0)return
    gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,started:false}
  }
  const ignoreClick=useRef(false)
  function pointerMove(e:PointerEvent<HTMLButtonElement>){
    const g=gesture.current
    if(!g||g.id!==e.pointerId)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(!g.started){
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){gesture.current=null;return}
      if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return
      e.currentTarget.setPointerCapture(e.pointerId);g.started=true
    }
    const value=Math.min(1,Math.abs(dx)/155)
    setGrip(value);world.current?.setPull(value)
  }
  function pointerEnd(e:PointerEvent<HTMLButtonElement>, cancel=false){
    const g=gesture.current
    gesture.current=null
    if(!g?.started)return
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
    ignoreClick.current=true
    setTimeout(()=>{ignoreClick.current=false},120)
    setGrip(0)
    if(!cancel&&Math.abs(e.clientX-g.x)>=29)next()
    else world.current?.setPull(0)
  }
  function actClick(e:MouseEvent<HTMLButtonElement>){
    if(ignoreClick.current){e.preventDefault();return}
    next()
  }
  const title=atCover?'ÌBÀDÀN':c.question
  const caption=atCover?(coverLifted?'How much of a city can you carry?':'A city told through the things its people carried, built and passed on.'):shots[c.id]?.[pose.index]??c.readerCopy
  const action=atCover?(coverLifted?'Step onto the ridge':'Lift the hem'):c.id==='mapo'?mapoActions[pose.index]:last?(nextId?'Next chapter':'Open the reading edition'):pose.index===0?c.control:c.states[pose.index+1].label
  const date=atCover?'RAYAB / IMMERSIVE EDITION':c.id==='mapo'?mapoDates[pose.index]:c.dateLabel

  return <main id="main" className="ibadan-folds" data-ibadan-mode={mode} data-chronology={timeline||undefined} data-chapter={pose.chapter} data-pose={atCover?'cover-'+pose.index:c.states[pose.index].key} data-motion={reduced?'reduced':'standard'}>
    <section className="ib-stage" aria-label={atCover?'Cover':c.title}>
      <div className="ib-stage-image" aria-hidden="true">
        <Image key={stageStill} src={stageStill} alt="" fill unoptimized sizes="100vw" onError={e=>{e.currentTarget.style.visibility='hidden'}} />
      </div>
      <div ref={canvas} className="ib-canvas" aria-hidden="true" />
      <div className="ib-scrim" aria-hidden="true" />
      <header className="ib-mast">
        <RayLink href="/" className="ib-ray" aria-label="Back to Rayab"><BrandMark/><span>RAYAB</span></RayLink>
        <span className="ib-edition">Field notes / Edition 01</span>
        <nav aria-label="Experience options">
          <button type="button" onClick={()=>book(true)} aria-haspopup="dialog">Chapters</button>
          <a href={hrefFor(c?.id,true)} onClick={e=>{e.preventDefault();book(true)}} aria-haspopup="dialog">Read</a>
        </nav>
      </header>
      {timeline&&<nav className="ib-chronology" aria-label="Chronological timeline">
        <div className="ib-chronology-guide">
          <span>THE TIMELINE <b>18 MOMENTS</b></span>
          <div className="ib-act-steps" aria-label="Jump to an act">{acts.map(item=>{
            const first=chapterFor(item.chapterIds[0])!
            return <a key={item.id} href={'/ibadan?edition=timeline&chapter='+first.id} aria-current={act?.id===item.id?'true':undefined} onClick={e=>{
              if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
              e.preventDefault();go(first.id,0,false,true)
            }}><span>{folio(item.id)}</span>{item.title}</a>
          })}</div>
        </div>
        <div className="ib-chronology-rail" ref={chronology}>
          <ol>{chapters.map(chapter=><li key={chapter.id}>
            <a href={'/ibadan?edition=timeline&chapter='+chapter.id} aria-current={chapter.id===c?.id?'step':undefined} onClick={e=>{
              if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
              e.preventDefault();go(chapter.id,0,false,true)
            }}>
              <span>{chapter.dateLabel}</span><strong>{chapter.title}</strong>
            </a>
          </li>)}</ol>
        </div>
      </nav>}
      <div className="ib-story">
        <div className="ib-kicker">{atCover?date:<>{folio(c.order)} / {act?.title} <span aria-hidden="true">·</span> {date}</>}</div>
        <h1>{title}</h1>
        {atCover&&<div className="ib-sub">A City in the Folds</div>}
        {!atCover&&<div className="ib-place">{c.place} <span aria-hidden="true">/</span> {c.stageStatus}</div>}
        <p className="ib-caption" aria-live="polite">{caption}</p>
        {!atCover&&last&&<p className="ib-reveal">{c.reveal}</p>}
        {c?.id==='mapo'&&pose.index===4&&<div className="ib-maker"><a href="https://africa.si.edu/collection/object/nmafa_96-1-18" target="_blank" rel="noreferrer">Madame Samuroh / Smithsonian</a><a href="https://www.vam.ac.uk/articles/adire-tied-and-dyed-indigo-textiles/" target="_blank" rel="noreferrer">Unidentified maker / V&amp;A</a><a href="https://artmuseum.princeton.edu/art/collections/objects/135166" target="_blank" rel="noreferrer">Separate wrapper / Princeton</a></div>}
        {timeline&&c?.id==='mapo'&&<p className="ib-branch-link"><RayLink href="/ibadan?edition=walk&from=timeline">Walk Mapo Hill on foot ↗</RayLink></p>}
        {timeline&&c?.id==='wntv'&&<div className="ib-signal">
          {signal===null?<button type="button" onClick={()=>signalAt(0)} disabled={mode==='loading'||joining}>Trace the signal ↗</button>:
            <>
              <div className="ib-signal-head"><b>{signalLayers[findSignal(signal)][0]}</b><button type="button" onClick={endSignal} aria-label="Close signal study">×</button></div>
              <p aria-live="polite">{signalLayers[findSignal(signal)][1]}</p>
              <label htmlFor="ib-signal-slider">{mode==='live'?'Move through the signal path':'Explore the signal path in text'}</label>
              <input id="ib-signal-slider" type="range" min={0} max={100} aria-valuetext={signalLayers[findSignal(signal)][0]} value={Math.round(signal*100)} onChange={e=>signalAt(e.currentTarget.valueAsNumber/100)} />
              <div className="ib-signal-stops">{['Camera','Control','Receiver'].map((stop,i)=><button key={stop} type="button" aria-pressed={findSignal(signal)===i} onClick={()=>signalAt([0,.5,1][i])}>{stop}</button>)}</div>
            </>
          }
        </div>}
        <div className="ib-actions">
          <button type="button" className="ib-grip" onClick={actClick} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={e=>pointerEnd(e,true)} style={{backgroundSize:(grip*100)+'% 100%'}} disabled={joining}>
            {action}<span aria-hidden="true">{last?'↗':'→'}</span>
          </button>
          {c&&pose.index>0&&<button type="button" className="ib-reset" onClick={()=>go(c.id,pose.index-1)} disabled={joining} aria-label="Previous view">←</button>}
        </div>
        {mode==='still'&&<p className="ib-alternative">Still edition <button type="button" onClick={()=>setRetry(x=>x+1)}>Try 3D</button></p>}
      </div>
      <footer className="ib-footer">
        <button type="button" disabled={atCover||joining} onClick={()=>c&&go(chapters[c.order-2]?.id??'cover')} aria-label="Previous chapter">← <span>Previous</span></button>
        <div className="ib-ticks" aria-hidden="true" data-timeline-replaced={timeline||undefined}>{chapters.map(chapter=><i key={chapter.id} data-current={chapter.id===c?.id||undefined} data-read={c&&chapter.order<c.order||undefined}/>)}</div>
        <span className="ib-count">{folio(c?.order??0)} / 18</span>
        <button type="button" onClick={()=>go(atCover?'origins':nextId??'water',0,!atCover&&!nextId)} disabled={joining} aria-label={atCover?'Start journey':nextId?'Next chapter':'Open sources'}><span>{atCover?'Begin':nextId?'Next':'Sources'}</span> →</button>
      </footer>
    </section>
    {c&&<section className="ib-context">
      <div><span className="ib-kicker">{c.evidenceLabel} / {c.states[pose.index].label}</span><h2>{c.title}</h2></div>
      <div><p>{c.readerCopy}</p><button type="button" onClick={()=>book(true)}>Read the evidence and sources ↗</button></div>
    </section>}
    <dialog ref={panel} className="ib-reader" aria-labelledby="ib-book" onCancel={e=>{e.preventDefault();book(false)}}>
      <div className="ib-reader-mast"><h2 id="ib-book" tabIndex={-1}>Reading edition</h2><button type="button" onClick={()=>book(false)} aria-label="Close reading edition">Close ×</button></div>
      {c&&<article id={'ib-folio-'+c.id} tabIndex={-1} className="ib-folio">
        <span className="ib-kicker">{folio(c.order)} / {c.dateLabel}</span><h3>{c.title}</h3>
        <Evidence chapter={c}/>
        <p><a href={hrefFor(c.id)} onClick={e=>{e.preventDefault();book(false)}}>Return to scene</a></p>
      </article>}
      <section className="ib-index" aria-label="All 18 chapters">
        <h3>Chapters / 18</h3>
        <p>Six highlights offer a shorter path through the story.</p>
        {acts.map(a=><section key={a.id}>
          <h4>{folio(a.id)} / {a.title}</h4><p>{a.question}</p>
          <ul>{a.chapterIds.map(id=>{
            const chapter=chapterFor(id)!
            return <li key={id}><a aria-current={id===c?.id?'page':undefined} href={hrefFor(id,true)} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(id,0,true,true)}}>{folio(chapter.order)} / {chapter.title}{id===a.highlight?' ★':''}</a><a className="ib-open-view" href={hrefFor(id)} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(id,0,false,true)}}>See scene ↗</a></li>
          })}</ul>
        </section>)}
        <details><summary>Original research sources</summary><ul className="ib-records">{ibadanSources.map(s=><li key={s.id}><a href={s.urls[0]} target="_blank" rel="noreferrer">{s.id} / {s.title}</a></li>)}</ul></details>
      </section>
    </dialog>
    <noscript>
      <style>{'.ibadan-folds .ib-stage button,.ibadan-folds .ib-context button{display:none}.ibadan-folds .ib-stage{min-height:35rem}'}</style>
      <section aria-label="Reading edition" className="ib-no-js">
        {c&&<Evidence chapter={c}/>}
        <h2>Read the chapters</h2>
        <ol>{chapters.map(chapter=><li key={chapter.id}><a href={hrefFor(chapter.id,true)}>{chapter.title}</a></li>)}</ol>
      </section>
    </noscript>
  </main>
}
