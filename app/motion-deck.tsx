"use client"
import {useEffect,useRef,useState} from "react"
import Image from "next/image"
import Script from "next/script"
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion"
import {Hand,Pointer,MoveHorizontal,MousePointerClick,ArrowRight,ChevronLeft,ChevronRight} from "lucide-react"
import type {Project} from "@/types/portfolio"

export default function MotionDeck({projects,portrait}:{projects:Project[];portrait:string}) {
  const preferred = projects.findIndex(p=>/object detection/i.test(p.title))
  const [index,setIndex]=useState(Math.max(0,preferred))
  const [enabled,setEnabled]=useState(false)
  const [status,setStatus]=useState("")
  const host=useRef<HTMLDivElement>(null)
  const hero=useRef<HTMLElement>(null)
  const swipe=useRef<number|null>(null)
  const reduced=useReducedMotion()
  const {scrollYProgress}=useScroll({target:hero,offset:["start start","end start"]})
  const lift=useTransform(scrollYProgress,[0,1],[0,50])
  const turn=useTransform(scrollYProgress,[0,1],[0,-7])
  const active=projects[index] || projects[0]
  function move(step:number) { if(projects.length) setIndex(i=>(i+step+projects.length)%projects.length) }

  useEffect(()=>{
    if(!enabled || !host.current) return
    const tracker=document.createElement("ox-hand-tracker")
    const report=(event:Event)=>{
      const {message,failed}=(event as CustomEvent<{message:string;failed?:boolean}>).detail
      setStatus(message)
      if(failed) setEnabled(false)
    }
    tracker.addEventListener("tracker-status",report)
    host.current.append(tracker)
    return ()=>{tracker.removeEventListener("tracker-status",report);tracker.remove()}
  },[enabled])

  return <>
    <Script src="/ox-controller.mjs" type="module" strategy="afterInteractive" onError={()=>{setEnabled(false);setStatus("Hand controls could not load. Refresh to try again.")}}/>
    <section className="ox-hero" ref={hero}>
      <motion.div className="ox-art" style={{y:reduced?0:lift,rotateY:reduced?0:turn}}>
        <Image src="/oxblood-deck.webp" fill priority sizes="(max-width:700px) 100vw, 65vw" alt="A rose-glass hand pinching a frosted project slide"/>
        {active && <a className="ox-art-project" href={`/projects/${active.slug}`}>
          <span className="ox-slide-caption" aria-live="polite">
            {active.thumbnail && <Image src={active.thumbnail} alt="" width={72} height={48} unoptimized/>}
            <span>{active.title}</span><ArrowRight size={18} aria-hidden/>
          </span>
        </a>}
      </motion.div>
      <div className="ox-intro"><h1>Work in<br/>motion.</h1>
      <div className="ox-byline"><Image src={portrait} alt="Portrait of Mohammed Owaies" width={84} height={84} priority unoptimized/>
        <p><strong>Mohammed Owaies</strong><span>AI &amp; ML Engineer</span></p>
      </div>
      <a className="ox-primary" href="#projects">Explore projects <ArrowRight size={18}/></a></div>
    </section>
    <div className="ox-guide">{[[Pointer,"Point to aim"],[MousePointerClick,"Pinch to open"],[MoveHorizontal,"Drag to browse"],[Hand,"Palm to scroll"]].map(([Icon,label])=>{
      const Glyph=Icon as typeof Hand
      return <span key={String(label)}><Glyph aria-hidden size={20}/>{String(label)}</span>
    })}
    <button type="button" aria-pressed={enabled} onClick={()=>{setStatus(enabled?"":"Starting hand controls…");setEnabled(!enabled)}}><Hand size={16}/>{enabled?"Stop hand controls":"Enable hand controls"}</button></div>
    <div ref={host}/><div className="ox-status" role="status">{status}</div>
    <section id="projects" className="ox-projects" aria-label="Project deck" tabIndex={0}
      onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(e.key==="ArrowRight"?1:-1)}}}>
      <header><h2>Selected projects</h2><div className="ox-pager">
      <button data-ox-prev aria-label="Previous project" disabled={projects.length<2} onClick={()=>move(-1)}><ChevronLeft/></button>
      <button data-ox-next aria-label="Next project" disabled={projects.length<2} onClick={()=>move(1)}><ChevronRight/></button></div></header>
      {active ? <motion.article key={active.id} initial={reduced?false:{opacity:.7,rotateY:-8,x:12}} animate={{opacity:1,rotateY:0,x:0}} transition={{duration:.35}}
       onPointerDown={e=>{swipe.current=e.clientX}} onPointerCancel={()=>{swipe.current=null}} onPointerUp={e=>{if(swipe.current!==null && Math.abs(e.clientX-swipe.current)>55)move(e.clientX<swipe.current?1:-1);swipe.current=null}}>
       <div className="ox-preview">{active.thumbnail ? <Image src={active.thumbnail} alt={active.title} fill sizes="(max-width:700px) 100vw, 50vw" unoptimized draggable={false}/> : <span>{active.title}</span>}</div>
       <div aria-live="polite"><small>{String(index+1).padStart(2,"0")} / {String(projects.length).padStart(2,"0")}</small><h3>{active.title}</h3><p>{active.short_description || active.detailed_description}</p>
       <div className="ox-links"><a className="ox-primary" href={`/projects/${active.slug}`}>View project ↗</a>{active.github_url&&<a href={active.github_url}>Code ↗</a>}</div></div>
      </motion.article>:<p>Project entries are currently unavailable.</p>}
    </section>
  </>
}
