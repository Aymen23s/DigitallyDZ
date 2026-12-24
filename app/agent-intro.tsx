'use client'

import type {Language} from '../lib/product-copy'

type IntroProps={badge:string,heading:string,accent:string,intro:string,language:Language}
const interfaceCopy={
 fr:{status:'Catalogue prêt',agents:['Design','Texte','Langue'],prompt:'charger-catalogue'},
 ar:{status:'الكاتالوغ جاهز',agents:['تصميم','نص','لغة'],prompt:'load-catalogue'},
 en:{status:'Catalogue ready',agents:['Design','Copy','Language'],prompt:'load-catalogue'},
}

export function AgentIntro({badge,heading,accent,intro,language}:IntroProps){
 const c=interfaceCopy[language]
 return <div className="agent-intro" key={language} data-language={language}>
  <div className="agent-terminal" aria-hidden="true">
   <div className="agent-terminal-bar" dir="ltr"><span className="agent-lights"><i/><i/><i/></span><span>digitally.dz / store</span><span className="agent-status-dot"/></div>
   <div className="agent-terminal-command"><span dir="ltr" className="agent-command"><b>$</b> {c.prompt} <span>--{language}</span><i/></span><span className="agent-ready">✓ {c.status}</span></div>
  </div>
  <div className="agent-copy">
   <div className="kicker agent-layer agent-layer-badge"><i/>{badge}</div>
   <h1 className="agent-title"><span className="agent-layer agent-layer-title">{heading}</span><br/><em className="agent-layer agent-layer-accent">{accent}</em></h1>
   <p className="agent-layer agent-layer-description">{intro}</p>
   <div className="agent-overlay" aria-hidden="true">
    {c.agents.map((name,i)=><span key={i} className={'agent-pointer agent-pointer-'+i}><svg viewBox="0 0 20 22"><path d="M1 1 19 11 10.6 12.8 7.1 21Z" fill="currentColor" stroke="#08251a" strokeWidth=".8"/></svg><span>{name}</span></span>)}
   </div>
  </div>
 </div>
}
