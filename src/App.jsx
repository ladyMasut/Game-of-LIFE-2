
import React, { useEffect, useState } from 'react'
import { initFirebase } from './firebase'

const achievements = [
  { id: 'travel_city', title: 'Navštívil iné mesto', category: 'Cestovanie', xp: 10, desc: 'Krátky výlet do iného mesta.' },
  { id: 'travel_country', title: 'Navštívil inú krajinu', category: 'Cestovanie', xp: 30, desc: 'Pevný krok za hranice vlastnej krajiny.' },
  { id: 'drive_license', title: 'Získal vodičák', category: 'Šoférovanie', xp: 50, desc: 'Oficiálne oprávnenie šoférovať.' },
  { id: 'drive_1000', title: 'Odšoféroval 1000 km', category: 'Šoférovanie', xp: 25, desc: 'Dlhšie cesty a skúsenosti za volantom.' },
  { id: 'run_5k', title: 'Odbehol 5 km', category: 'Zdravie', xp: 15, desc: 'Krátky beh 5 kilometrov.' },
  { id: 'quit_smoking', title: 'Prestál fajčenie', category: 'Zdravie', xp: 80, desc: 'Veľký životný úspech — prestal si fajčiť.' },
  { id: 'course_done', title: 'Dokončil kurz', category: 'Vzdelanie', xp: 40, desc: 'Ukončený online alebo offline kurz.' },
  { id: 'learn_lang', title: 'Naučil sa nový jazyk', category: 'Vzdelanie', xp: 70, desc: 'Dlhodobé úsilie naučiť sa jazyk.' }
]
const categories = ['Cestovanie','Šoférovanie','Zdravie','Vzdelanie']

const STORAGE_KEY = 'game_of_life_v1_data'

function Splash({progress, visuallyComplete}){
  const pct = Math.min(100, Math.round(progress))
  const dash = (pct/100)*282.743
  return (
    <div className="splash">
      <canvas id="stars" className="stars" aria-hidden="true"></canvas>
      <div className="splash-center">
        <svg width="160" height="160" viewBox="0 0 100 100" className="logo-plate" aria-hidden="true">
          <defs>
            <linearGradient id="g" x1="0" x2="1">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="45" fill="#7c3aed" />
          <text x="50%" y="54%" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="700" fontFamily="Arial">GOL</text>
          <g className={`loader ${visuallyComplete ? 'fade' : ''}`}>
            <circle cx="50" cy="50" r="45" fill="transparent" stroke="#2b0136" strokeWidth="8" />
            <circle cx="50" cy="50" r="45" fill="transparent" stroke="url(#g)" strokeWidth="8"
              strokeDasharray="282.743" strokeDashoffset={282.743 - dash} strokeLinecap="round" transform="rotate(-90 50 50)"/>
          </g>
        </svg>
        <div className="splash-text">Loading Game of LIFE... {pct}%</div>
      </div>
    </div>
  )
}

function AppShell({onReady}){
  const [data, setData] = useState(()=>{
    try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { totalXp:0, completed:{} } }catch{ return { totalXp:0, completed:{} } }
  })
  const [selectedCategory, setSelectedCategory] = useState(categories[0])
  const level = Math.floor((data.totalXp||0)/100)+1
  const xpInLevel = (data.totalXp||0)%100

  function complete(ach){
    if(data.completed && data.completed[ach.id]) return
    const newTotal = (data.totalXp||0)+ach.xp
    const newCompleted = {...(data.completed||{}), [ach.id]: true}
    const newData = { totalXp:newTotal, completed:newCompleted }
    setData(newData); localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
  }

  function xpByCategory(cat){ return achievements.filter(a=>a.category===cat && data.completed && data.completed[a.id]).reduce((s,a)=>s+a.xp,0) }

  return (
    <div className="app-root">
      <header className="hdr">
        <div className="brand"><div className="brand-title">Game of LIFE</div><div className="brand-sub">Turn ordinary life into an epic journey</div></div>
        <div className="hdr-right">
          <div className="xpbar">
            <div className="xpfill" style={{width: `${(xpInLevel/100)*100}%`}}></div>
          </div>
          <div className="lvl">Lv {level}</div>
        </div>
      </header>
      <main className="main-grid">
        <aside className="sidebar">
          {categories.map(c=> <button key={c} className={`cat ${selectedCategory===c?'active':''}`} onClick={()=>setSelectedCategory(c)}>{c}<div className="catxp">{xpByCategory(c)} XP</div></button>)}
        </aside>
        <section className="content">
          <h2>{selectedCategory} • Splnené: {Object.keys(data.completed||{}).length}</h2>
          <div className="achlist">
            {achievements.filter(a=>a.category===selectedCategory).map(a=>{
              const done = data.completed && data.completed[a.id]
              return (<div className={`ach ${done?'done':''}`} key={a.id}><div className="left"><div className="pill">{a.xp} XP</div><div><div className="t">{a.title}</div><div className="d">{a.desc}</div></div></div>{done? <div className="done">Splnené</div> : <button onClick={()=>complete(a)} className="btn">Splniť</button>}</div>)
            })}
          </div>
          <div className="footerstats">Celkové XP: {data.totalXp||0} • Level {level}</div>
        </section>
      </main>
    </div>
  )
}

export default function App(){
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [visuallyComplete, setVisuallyComplete] = useState(false)

  useEffect(()=>{
    const canvas = document.getElementById('stars')
    if(canvas){
      const ctx = canvas.getContext('2d')
      function resize(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight }
      resize()
      window.addEventListener('resize', resize)
      const stars = []
      for(let i=0;i<120;i++){ stars.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*1.4,alpha:Math.random()}) }
      let raf
      function draw(){ ctx.fillStyle = '#000000'; ctx.fillRect(0,0,canvas.width,canvas.height); for(const s of stars){ ctx.fillStyle = `rgba(255,255,255,${s.alpha*0.9})`; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill() } raf = requestAnimationFrame(draw) }
      draw()
      return ()=>{ cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
    }
  },[])

  useEffect(()=>{
    const steps = [
      {name:'init-firebase', weight:40, fn: ()=> initFirebase()},
      {name:'load-assets', weight:30, fn: ()=> new Promise(res=> setTimeout(res, 600))},
      {name:'mount-ui', weight:30, fn: ()=> new Promise(res=> setTimeout(res, 400))}
    ]

    let cancelled = false

    async function run(){
      for(const s of steps){
        try{
          const p = s.fn()
          if(p && typeof p.then === 'function'){
            // incremental
            let local = 0
            const increments = 10
            const incAmount = s.weight / increments
            for(let i=0;i<increments;i++){
              if(cancelled) break
              await new Promise(r=> setTimeout(r, Math.max(20, s.weight*6)))
              setProgress(prev=>Math.min(100, prev + incAmount))
            }
            await p
          } else {
            setProgress(prev=>Math.min(100, prev + s.weight))
          }
        }catch(e){ console.error('Step failed', s.name, e) }
      }
      setProgress(100)
      setTimeout(()=>{ setVisuallyComplete(true); setTimeout(()=> setReady(true), 600) }, 400)
    }
    run()
    const fallback = setTimeout(()=>{ if(!cancelled){ setProgress(100); setVisuallyComplete(true); setTimeout(()=> setReady(true),500) } }, 8000)
    return ()=>{ cancelled = true; clearTimeout(fallback) }
  },[])

  if(!ready) return <Splash progress={progress} visuallyComplete={visuallyComplete} />
  return <AppShell />
}
