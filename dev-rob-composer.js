/* Composizione procedurale originale per il piano roll. */
window.C14=window.C14||{};
C14.RobComposer=(()=>{
  const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
  function compose(req){
    const s=String(req.message||"").toLowerCase();
    if(req.context?.module!=="Soundtrack and Sounds"||!/^(?:crea|componi|genera|fammi|scrivi)\b/.test(s)||!/musica|brano|melodia|tema|colonna sonora|base/.test(s)||/\bnon\b/.test(s))return null;
    if(req.canEdit===false)return {reply:"Attiva Permetti Modifica per preparare la composizione."};
    let d;try{d=JSON.parse(req.context.text);}catch{return null;}
    if(!Array.isArray(d.tracks))return null;
    const moods=[
      [/horror|inquiet|paura|tens/,45,[0,1,3,5,6,8,10],72,[[0,1,0,6],[0,3,1,0]]],
      [/trist|malincon|dolce/,53,[0,2,3,5,7,8,10],78,[[0,5,2,6],[0,3,5,4]]],
      [/epic|battagl|eroic/,50,[0,2,3,5,7,8,10],110,[[0,5,3,6],[0,3,5,4]]],
      [/alleg|felic|gioios|danza/,60,[0,2,4,5,7,9,11],124,[[0,4,5,3],[0,3,4,0]]],
      [/calm|ambient|rilass|sogn/,57,[0,2,3,5,7,9,10],82,[[0,3,1,4],[0,5,3,0]]]
    ];
    const [,root,scale,tempo,progressions]=moods.find(([re])=>re.test(s))||[null,60,[0,2,4,5,7,9,11],100,[[0,3,4,0],[0,5,3,4]]];
    let seed=2166136261;for(const c of s)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const progression=progressions[Math.floor(random()*progressions.length)];
    const bpm=Math.max(40,Math.min(240,+(s.match(/(\d{2,3})\s*bpm/)||[])[1]||tempo));
    const bars=/\b1\s*battut/.test(s)?1:/\b2\s*battut/.test(s)?2:4,n=bars*16;
    const note=(degree,oct=0)=>root+scale[((degree%7)+7)%7]+12*(Math.floor(degree/7)+oct);
    const track=(name,instrument,wave,volume,pan)=>({id:uid(),name,instrument,wave,volume,pan,patternBars:bars,pitch:root,notes:Array(n).fill(null),durations:Array(n).fill(1),muted:false,sample:"",effect:null});
    const melody=track("Tema","piano","triangle",.36,-.1),chords=track("Accordi","strings","sawtooth",.13,.22),
      bass=track("Basso","bass","triangle",.26,0),arp=track("Arpeggio","bell","sine",.14,-.38),
      pulse=track("Impulso","flute","sine",.12,.4);
    const motif=[0,2,1,4,3,2,0,1].map(x=>(x+Math.floor(random()*3))%5);
    for(let b=0;b<bars;b++){
      const base=progression[b%4],start=b*16,tri=[base,base+2,base+4];
      chords.notes[start]=tri.map(x=>note(x,1));chords.durations[start]=8;
      chords.notes[start+8]=tri.map(x=>note(x,1));chords.durations[start+8]=7;
      for(const k of [0,8,12]){bass.notes[start+k]=[note(base+(k===12?4:0),-1)];bass.durations[start+k]=k===0?6:3;}
      for(let k=0;k<8;k++){arp.notes[start+k*2]=[note(tri[k%3],1)];arp.durations[start+k*2]=1;}
      for(let k=0;k<4;k++){
        const pos=start+k*4,degree=base+motif[(k+b*2)%8];
        melody.notes[pos]=[note(degree,1)];melody.durations[pos]=k===3?3:2;
        if((k+b)%2===1){pulse.notes[pos+2]=[note(base+4,1)];pulse.durations[pos+2]=1;}
      }
    }
    d.bpm=bpm;d.bars=bars;d.patternBars=bars;d.tracks=[melody,chords,bass,arp,pulse];d.loop=true;
    return {reply:"Ho preparato una composizione di "+bars+" battute a "+bpm+" BPM con tema, accordi, basso, arpeggio e risposte ritmiche. Ascoltala e modifica le singole tracce.",expression:"focused",preview:"Composizione a cinque tracce",actions:[{type:"replace_document",data:d}]};
  }
  return {compose};
})();
