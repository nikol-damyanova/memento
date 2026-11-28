import { useEffect, useRef, useState, type ReactNode } from 'react'

type Task = { id: string; text: string; done: boolean; date: string; priority: boolean }
type ChecklistItem = { id: string; text: string; done: boolean; priority: boolean }
type Notebook = { id: string; name: string; text: string; items?: ChecklistItem[] }
type Event = { id: string; title: string; date: string; time: string }
type Skin = { name: string; accent: string; bg: string; paper: string; ink: string; font: string; backgroundImage?: string }
type CustomFont = { id: string; name: string; source: string }
type Data = { tasks: Task[]; notes: Notebook[]; events: Event[]; diary: Record<string, string>; skin: Skin; fonts?: CustomFont[] }
declare global { interface Window { desktop?: { widget: (value: boolean) => void } } }
const skins: Skin[] = [
  { name: 'Lavender days', accent: '#75619b', bg: '#eeecf2', paper: '#fffefb', ink: '#393641', font: 'sans-serif' },
  { name: 'Color pop', accent: '#285fbc', bg: '#f7d977', paper: '#fffdf5', ink: '#243145', font: 'sans-serif' },
  { name: 'Midnight', accent: '#bca5ec', bg: '#191a22', paper: '#262732', ink: '#f0edf8', font: 'sans-serif' },
  { name: 'Business as usual', accent: '#316357', bg: '#e8edea', paper: '#ffffff', ink: '#293b35', font: 'sans-serif' },
  { name: 'Pink daydream', accent: '#a44372', bg: '#f8e6ed', paper: '#fff9fc', ink: '#60384c', font: 'cursive' },
]
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const today = dateKey(new Date())
const uid = () => crypto.randomUUID()
const initial: Data = {
  tasks: [
    { id: '1', text: 'A little space to plan the day', done: true, date: today, priority: false },
    { id: '2', text: 'Write down three things I’m grateful for', done: false, date: today, priority: true },
    { id: '3', text: 'Make time for a little movement', done: false, date: today, priority: false },
    { id: '4', text: 'Read a chapter of my book', done: false, date: today, priority: false },
    { id: '5', text: 'Plan something to look forward to', done: false, date: today, priority: false },
  ],
  notes: [],
  events: [], diary: {}, skin: skins[0],
}
function Icon({name, size=20}: {name:string;size?:number}) {
  const paths: Record<string, ReactNode> = {
    check: <path d="m5 12 4 4L19 6"/>, plus: <path d="M12 5v14M5 12h14"/>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h.01M12 15h.01M16 15h.01"/></>,
    book: <><path d="M4 3h13a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v18M11 8h4m-4 4h4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7c-1-.6-.5-2.3.7-2.3H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><path d="M7 10h.01M10 6h.01M15 7h.01M6 14h.01"/></>,
    arrow: <path d="m9 5 7 7-7 7"/>, down: <path d="m7 10 5 5 5-5"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    download: <><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4M4 16v5h16v-5"/></>,
    leaf: <><path d="M5 20C2 8 12 3 21 3c0 11-5 17-13 14M4 21 16 9"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.book}</svg>
}
const fontChoices = [
  { id: 'sans-serif', name: 'DM Sans · Clean & simple', family: '"DM Sans", sans-serif' },
  { id: 'cursive', name: 'Caveat · Handwritten', family: '"Caveat", cursive' },
  { id: 'serif', name: 'Lora · Bookish', family: '"Lora", Georgia, serif' },
  { id: 'mono', name: 'Monospace · Typewriter', family: '"Liberation Mono", "Courier New", monospace' },
  { id: 'system', name: 'System · Ubuntu / desktop', family: 'Ubuntu, system-ui, sans-serif' },
]
const fontFamily = (id: string) => fontChoices.find(f=>f.id===id)?.family || (id.startsWith('custom-') ? `"${id.replace(/[^a-zA-Z0-9-]/g,'')}", sans-serif` : fontChoices[0].family)
const readDataUrl = (file: File) => new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('This file could not be read.'));reader.readAsDataURL(file)})
function Appearance({data,change}:{data:Data;change:(data:Data)=>void}) {
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const commit=(next:Data)=>{
    try { if(JSON.stringify(next).length>4_000_000)throw Error();localStorage.setItem('little-notebook',JSON.stringify(next));change(next);setError('') }
    catch { setError('Not enough local storage. Remove an upload or export a backup first.'); }
  }
  const skin=(patch:Partial<Skin>)=>commit({...data,skin:{...data.skin,...patch,name:'My custom skin'}})
  const upload=async (file:File|undefined,kind:'font'|'image')=>{
    if(!file)return
    setBusy(true);setError('')
    try {
      if(kind==='font'){
        if(!/\.(woff2?|ttf|otf)$/i.test(file.name)||file.size>600_000)throw Error('Choose a WOFF2, WOFF, TTF, or OTF file under 600 KB.')
        if((data.fonts?.length||0)>=5)throw Error('You can keep up to five custom fonts. Remove one to add another.')
        const source=await readDataUrl(file);const id=`custom-${uid()}`
        await new FontFace(id,`url("${source}")`).load()
        commit({...data,fonts:[...(data.fonts||[]),{id,name:file.name.replace(/\.[^.]+$/,''),source}],skin:{...data.skin,font:id,name:'My custom skin'}})
      }else{
        if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>10_000_000)throw Error('Choose a PNG, JPG, or WebP image under 10 MB.')
        const bitmap=await createImageBitmap(file)
        const canvas=document.createElement('canvas');const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height))
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
        const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing is not available.')
        ctx.fillStyle=data.skin.bg;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
        const source=canvas.toDataURL('image/jpeg',0.8)
        if(source.length>1_400_000)throw Error('This image is too detailed for local storage. Try a smaller image.')
        skin({backgroundImage:source})
      }
    }catch(e){setError(e instanceof Error?e.message:'This file could not be loaded.')}
    finally {setBusy(false)}
  }
  return <div className="space-y-6">
    <p className="text-sm">A different mood for every kind of day.</p>
    <div className="grid gap-2">{skins.map(s=><button disabled={busy} onClick={()=>commit({...data,skin:s})} key={s.name} className={`flex min-h-11 items-center gap-3 rounded-lg border px-4 text-sm hover:bg-black/5 ${data.skin.name===s.name?'border-[var(--accent)]':'border-current/20'}`}><span style={{background:s.bg,borderColor:s.accent}} className="size-6 rounded-full border-4"/>{s.name}{data.skin.name===s.name&&<span className="ml-auto"><Icon name="check" size={17}/></span>}</button>)}</div>
    <section><h3 className="mb-3 text-sm font-medium">Your palette</h3><div className="grid grid-cols-2 gap-3">{(['accent','bg','paper','ink'] as const).map(key=><label key={key} className="flex min-h-11 items-center justify-between gap-2 text-sm">{({accent:'Accent',bg:'Background',paper:'Paper',ink:'Text'})[key]}<input type="color" value={data.skin[key]} onChange={e=>skin({[key]:e.target.value})} className="h-11 w-14 cursor-pointer rounded"/></label>)}</div></section>
    <section className="space-y-3"><label className="block text-sm font-medium">Notebook font<select disabled={busy} value={data.skin.font} onChange={e=>skin({font:e.target.value})} className="mt-2 min-h-11 w-full rounded-lg border border-current/20 bg-transparent px-3 text-sm">{fontChoices.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}{data.fonts?.map(f=><option key={f.id} value={f.id}>{f.name} · Uploaded</option>)}</select></label>
    <p style={{fontFamily:fontFamily(data.skin.font)}} className="rounded-lg border border-current/15 p-4 text-lg">Small steps. Softer days. 0123456789</p>
    <label className="block text-sm">Upload your own font<input disabled={busy} type="file" accept=".woff2,.woff,.ttf,.otf" className="mt-2 block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-current/20 file:px-3" onChange={e=>{void upload(e.target.files?.[0],'font');e.target.value=''}}/></label><p className="text-sm">WOFF2, WOFF, TTF, or OTF · up to 600 KB each · five fonts maximum. Only upload fonts you’re allowed to use.</p>
    {data.fonts?.map(f=><div key={f.id} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate">{f.name}</span><button disabled={busy} onClick={()=>commit({...data,fonts:data.fonts?.filter(v=>v.id!==f.id),skin:{...data.skin,font:data.skin.font===f.id?'sans-serif':data.skin.font}})} aria-label={`Remove font ${f.name}`} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Icon name="trash" size={17}/></button></div>)}</section>
    <section className="space-y-3"><h3 className="text-sm font-medium">Background image</h3>{data.skin.backgroundImage&&<><img src={data.skin.backgroundImage} alt="Your notebook background" className="h-32 w-full rounded-lg object-cover" onError={()=>{setError('This background could not be displayed.');skin({backgroundImage:undefined})}}/><button className="min-h-11 rounded-lg border border-current/20 px-4 text-sm" onClick={()=>skin({backgroundImage:undefined})}>Remove background</button></>}<label className="block text-sm">Upload a background<input disabled={busy} type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-current/20 file:px-3" onChange={e=>{void upload(e.target.files?.[0],'image');e.target.value=''}}/></label><p className="text-sm">PNG, JPG, or WebP · up to 10 MB. Images are resized to save space and softly tinted to keep your notes readable.</p></section>
    <p className="text-sm">Uploads stay on this device and are included in exported backups. Presets reset the background; your uploaded fonts remain available. Choose contrasting text and paper colors.</p>
    <p role="status" aria-live="polite" className="text-sm font-medium">{busy?'Preparing your upload…':error}</p>
  </div>
}
function Modal({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{ ref.current?.showModal() },[])
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}} className="m-auto max-h-[90dvh] w-[min(520px,92vw)] overflow-y-auto rounded-2xl border border-black/10 bg-[var(--paper)] p-7 text-[var(--ink)] shadow-2xl backdrop:bg-[#24202e]/35"><div className="mb-6 flex items-center justify-between"><h2 className="font-serif text-2xl">{title}</h2><button aria-label="Close dialog" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-black/5"><Icon name="close"/></button></div>{children}</dialog>
}
function notebookItems(note: Notebook): ChecklistItem[] {
  return note.items ?? note.text.split('\n').map((text,index)=>({id:`legacy-${index}`,text:text.replace(/^\s*(?:☐|☑|✓|[-*]\s+\[[ xX]\])\s*/,'').trim(),done:/^\s*(?:☑|✓|[-*]\s+\[[xX]\])/.test(text),priority:false})).filter(item=>item.text)
}
function NotebookChecklist({note,change}:{note:Notebook;change:(items:ChecklistItem[])=>void}) {
  const [text,setText]=useState('')
  const [filter,setFilter]=useState('All tasks')
  const items=notebookItems(note)
  const completed=items.filter(item=>item.done).length
  const update=(id:string,patch:Partial<ChecklistItem>)=>change(items.map(item=>item.id===id?{...item,...patch}:item))
  const visible=items.filter(item=>filter==='All tasks'||(filter==='Completed'?item.done:!item.done))
  return <div className="flex min-h-0 flex-1 flex-col">
    <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-3">
      <p className="text-sm">{completed} of {items.length} completed</p>
      <label className="flex items-center gap-2 text-sm">Show<select aria-label={`Filter ${note.name} items`} className="min-h-11 bg-transparent px-2" value={filter} onChange={e=>setFilter(e.target.value)}>{['All tasks','To do','Completed'].map(value=><option key={value}>{value}</option>)}</select></label>
    </div>
    <div role="region" aria-label={`${note.name} to-do list`} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="divide-y divide-current/10">{visible.map(item=><div key={item.id} className="flex min-h-[68px] items-center gap-2">
        <button onClick={()=>update(item.id,{done:!item.done})} aria-label={`Mark ${item.text} ${item.done?'incomplete':'complete'}`} aria-pressed={item.done} className="grid size-11 shrink-0 place-items-center"><span className={`grid size-[21px] place-items-center rounded-md border ${item.done?'border-[var(--accent)] bg-[var(--accent)] text-[var(--paper)]':'border-current/30'}`}>{item.done&&<Icon name="check" size={15}/>}</span></button>
        <span className={`min-w-0 flex-1 whitespace-pre-wrap break-words text-sm ${item.done?'line-through':''}`}>{item.text}</span>
        <button onClick={()=>update(item.id,{priority:!item.priority})} aria-label={`Toggle priority for ${item.text}`} aria-pressed={item.priority} className={`grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5 ${item.priority?'text-[var(--accent)]':''}`}><Icon name="star" size={17}/></button>
        <button onClick={()=>change(items.filter(v=>v.id!==item.id))} aria-label={`Delete ${item.text}`} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Icon name="trash" size={16}/></button>
      </div>)}</div>
      {!visible.length&&<div className="py-10 text-sm">{items.length?'No items match this filter.':'A fresh list. Add your first little thing below.'}</div>}
    </div>
    <form className="mt-4 flex shrink-0 items-center gap-2 rounded-lg border border-dashed border-current/25 px-3" onSubmit={e=>{e.preventDefault();if(text.trim()){change([...items,{id:uid(),text:text.trim(),done:false,priority:false}]);setText('')}}}>
      <Icon name="plus" size={18}/><input aria-label={`New item in ${note.name}`} value={text} onChange={e=>setText(e.target.value)} placeholder="Add a little to-do…" className="min-h-12 min-w-0 flex-1 bg-transparent text-sm"/><button type="submit" className="min-h-11 px-3 text-sm text-[var(--accent)]">Add</button>
    </form>
    <div className="mt-4 flex shrink-0 items-center gap-3 text-sm"><progress aria-label={`${note.name} completion`} max={Math.max(1,items.length)} value={completed} className="h-2 min-w-0 flex-1 accent-[var(--accent)]"/><span>{items.length?Math.round(completed/items.length*100):0}% complete</span></div>
  </div>
}
export default function App() {
  const [data,setData] = useState<Data>(()=>{try {const saved=JSON.parse(localStorage.getItem('little-notebook')||'null');if(saved?.tasks && saved?.skin && saved?.notes && saved?.diary && saved?.events)return {...saved,notes:saved.notes.filter((n:Notebook)=>!((n.id==='groceries'&&n.name==='Groceries'&&n.text==='The little essentials\n\n☐ Fresh fruit\n☐ Oat milk\n☐ Something sweet')||(n.id==='university'&&n.name==='University'&&n.text==='')))}}catch{} return initial})
  const [tab,setTab] = useState('todo')
  const [sidebarOpen,setSidebarOpen]=useState(()=>{try{return localStorage.getItem('memento-sidebar')!=='collapsed'}catch{return true}})
  const toggleSidebar=()=>setSidebarOpen(open=>{try{localStorage.setItem('memento-sidebar',open?'collapsed':'expanded')}catch{}return !open})
  const [widget,setWidget] = useState(false)
  const [modal,setModal] = useState<'skin'|'new'|'backup'|'event'|'delete'|null>(null)
  const [selected,setSelected] = useState(today)
  const [month,setMonth] = useState(new Date(new Date().getFullYear(),new Date().getMonth(),1))
  const [taskText,setTaskText] = useState('')
  const [filter,setFilter] = useState('All tasks')
  const [name,setName] = useState('')
  const [eventTitle,setEventTitle] = useState('')
  const [eventTime,setEventTime] = useState('09:00')
  const [message,setMessage] = useState('')
  const file = useRef<HTMLInputElement>(null)
  useEffect(()=>{
    let cancelled=false
    const loaded:FontFace[]=[]
    for(const f of data.fonts||[]){
      if(!/^custom-[a-zA-Z0-9-]+$/.test(f.id)||!/^data:[^,]*;base64,[A-Za-z0-9+/=]+$/.test(f.source))continue
      const face=new FontFace(f.id,`url("${f.source}")`)
      face.load().then(v=>{if(!cancelled){document.fonts.add(v);loaded.push(v)}}).catch(()=>{if(!cancelled)setMessage(`Could not load ${f.name}. Try uploading it again.`)})
    }
    return ()=>{cancelled=true;loaded.forEach(f=>document.fonts.delete(f))}
  },[data.fonts])
  useEffect(()=>{try{localStorage.setItem('little-notebook',JSON.stringify(data))}catch{setMessage('Storage is full or unavailable. Please export a backup.')}},[data])
  const updateTask=(id:string,patch:Partial<Task>)=>setData(d=>({...d,tasks:d.tasks.map(t=>t.id===id?{...t,...patch}:t)}))
  const addTask=(e:React.FormEvent)=>{e.preventDefault();if(taskText.trim()){setData(d=>({...d,tasks:[...d.tasks,{id:uid(),text:taskText.trim(),done:false,date:selected,priority:false}]}));setTaskText('')}}
  const switchWidget=()=>{setWidget(v=>!v);window.desktop?.widget(!widget)}
  const dayTasks=data.tasks.filter(t=>t.date===selected)
  const completed=dayTasks.filter(t=>t.done).length
  const selectedDate=new Date(selected+'T12:00:00')
  const niceDate=selectedDate.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
  const button='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm transition-colors hover:bg-black/5'
  const field='min-h-11 w-full rounded-lg border border-current/20 bg-transparent px-3 text-sm'
  const activeNote=data.notes.find(n=>n.id===tab)
  const taskList=<div className="divide-y divide-current/8">{dayTasks.filter(t=>filter!=='To do'||!t.done).filter(t=>filter!=='Completed'||t.done).map(t=><div key={t.id} className="group flex min-h-[68px] items-center gap-3"><button onClick={()=>updateTask(t.id,{done:!t.done})} aria-label={`Mark ${t.text} ${t.done?'incomplete':'complete'}`} aria-pressed={t.done} className="grid size-11 shrink-0 place-items-center"><span className={`grid size-[21px] place-items-center rounded-md border ${t.done?'border-[var(--accent)] bg-[var(--accent)] text-[var(--paper)]':'border-current/25'}`}>{t.done&&<Icon name="check" size={15}/>}</span></button><span className={`flex-1 text-sm ${t.done?'line-through opacity-60':''}`}>{t.text}</span><button className={`grid size-11 place-items-center ${t.priority?'text-[var(--accent)]':'opacity-35 hover:opacity-100'}`} onClick={()=>updateTask(t.id,{priority:!t.priority})} aria-label="Toggle priority" aria-pressed={t.priority}><Icon name="star" size={17}/></button><button onClick={()=>setData(d=>({...d,tasks:d.tasks.filter(x=>x.id!==t.id)}))} className="grid size-11 place-items-center opacity-40 hover:opacity-100" aria-label={`Delete ${t.text}`}><Icon name="trash" size={16}/></button></div>)}{!dayTasks.length&&<p className="py-8 text-sm opacity-70">A fresh page. What would you like to do?</p>}</div>
  const taskForm=<form onSubmit={addTask} className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-current/20 px-3"><Icon name="plus" size={18}/><input value={taskText} onChange={e=>setTaskText(e.target.value)} placeholder="Add a little to-do…" aria-label="New task" className="min-h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"/><button type="submit" className="min-h-11 px-2 text-sm text-[var(--accent)]">Add</button></form>
  return <div style={{'--accent':data.skin.accent,'--paper':data.skin.paper,'--ink':data.skin.ink,'--bg':data.skin.bg,...(data.skin.font!=='sans-serif'?{'--font-serif':fontFamily(data.skin.font)}:{}),fontFamily:fontFamily(data.skin.font),...(data.skin.backgroundImage?.startsWith('data:image/')?{backgroundImage:`linear-gradient(color-mix(in srgb, ${data.skin.bg} 80%, transparent),color-mix(in srgb, ${data.skin.bg} 80%, transparent)), url("${data.skin.backgroundImage}")`,backgroundSize:'cover',backgroundPosition:'center',backgroundAttachment:'fixed'}:{})} as React.CSSProperties} className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
    {widget?<main className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--paper)] p-5"><div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-[var(--accent)]"><Icon name="book"/><span className="font-serif text-xl">memento</span></div><button onClick={switchWidget} className={button}><Icon name="grid" size={17}/>Full notebook</button></div><p className="shrink-0 text-sm opacity-70">{niceDate}</p><h1 className="mt-2 mb-3 shrink-0 font-serif text-3xl">One thing at a time.</h1><div tabIndex={0} role="region" aria-label="Widget to-do list" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{taskList}</div><div className="shrink-0">{taskForm}</div><p className="mt-4 shrink-0 text-sm opacity-60">{completed} of {dayTasks.length} little things done</p>{!window.desktop&&<p className="mt-2 shrink-0 text-sm">Preview mode — automatic window resizing works in the Ubuntu desktop app.</p>}</main>:
    <div className="flex min-h-screen md:h-dvh md:min-h-0 md:overflow-hidden">
      <aside id="notebook-sidebar" aria-label="Notebook navigation" className={`hidden w-[238px] shrink-0 flex-col border-r border-black/5 bg-[var(--paper)]/50 px-6 py-5 ${sidebarOpen?'lg:flex':''}`}>
        <div className="flex items-center gap-3 text-[var(--accent)]"><span className="grid size-10 place-items-center rounded-xl bg-[var(--accent)]/10"><Icon name="book" size={23}/></span><span className="font-serif text-[25px] tracking-tight">memento</span></div>
        <p className="mt-3 pl-1 text-sm opacity-65">A little space for your life.</p>
        <div className="mt-6 text-[12px] font-medium tracking-[.18em] opacity-55">YOUR SPACE</div>
        <nav className="mt-4 space-y-2">{[{id:'todo',label:'My notebook',icon:'book'},{id:'calendar',label:'Calendar',icon:'calendar'}].map(item=><button key={item.id} onClick={()=>setTab(item.id)} className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-sm ${tab===item.id?'bg-[var(--accent)]/12 font-medium text-[var(--accent)]':'hover:bg-black/5'}`}><Icon name={item.icon} size={19}/>{item.label}{tab===item.id&&<span className="ml-auto size-1.5 rounded-full bg-[var(--accent)]"/>}</button>)}</nav>
        <div className="mt-5 text-[12px] font-medium tracking-[.18em] opacity-55">MAKE IT YOURS</div>
        <button onClick={()=>setModal('skin')} className={`${button} mt-3 justify-start px-3`}><Icon name="palette" size={19}/>Appearance</button>
        <button onClick={switchWidget} className={`${button} justify-start px-3`}><Icon name="grid" size={19}/>Widget mode</button>
        <div className="mt-auto pt-4">
          <div className="rounded-xl border border-[var(--accent)]/15 bg-[var(--accent)]/5 px-4 py-5 [@media(max-height:800px)]:hidden"><div className="mb-3 text-[var(--accent)]"><Icon name="leaf" size={25}/></div><p className="font-serif text-lg leading-relaxed">Small steps.<br/>Softer days.</p><p className="mt-2 text-sm leading-relaxed opacity-65">You don’t have to do<br/>it all, all at once.</p></div>
          <button onClick={()=>setModal('backup')} className={`${button} mt-6 w-full justify-start px-1 opacity-70`}><span className="size-1.5 rounded-full bg-[#6e8972]"/>Saved on this device<Icon name="down" size={14}/></button>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <main className="mx-auto flex min-h-0 w-full flex-1 flex-col px-5 pt-5 pb-2 sm:px-8 xl:px-12">
          <div className="flex shrink-0 items-start justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-sm text-[var(--accent)]"><Icon name="sun" size={18}/><span>A fresh page, a fresh start</span></div><h1 className="font-serif text-[30px] leading-tight tracking-[-1px] xl:text-[38px]">{tab==='calendar'?'Room for what matters.':'Make room for your day.'}</h1><p className="mt-2 text-sm opacity-65 [@media(max-height:650px)]:hidden">A few plans, a little reflection, and everything in between.</p></div><div className="hidden pt-3 text-right md:block"><p className="text-sm">{new Date().toLocaleDateString('en-US',{weekday:'long'})}</p><p className="mt-1 text-sm opacity-60">{new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</p></div></div>
          <div className="mt-5 flex min-w-0 shrink-0 items-end gap-1 border-b border-current/15">
            <button onClick={toggleSidebar} aria-label={sidebarOpen?'Collapse sidebar':'Expand sidebar'} title={sidebarOpen?'Collapse sidebar':'Expand sidebar'} aria-expanded={sidebarOpen} aria-controls="notebook-sidebar" className="mb-1 mr-1 hidden size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5 lg:grid"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d={sidebarOpen?'m16 9-3 3 3 3':'m13 9 3 3-3 3'}/></svg></button>
            <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto" role="tablist" aria-label="Notebook pages">{[{id:'todo',name:'To-do',icon:'check'},{id:'calendar',name:'Calendar',icon:'calendar'},...data.notes.map(n=>({...n,icon:'book'}))].map(n=><button role="tab" aria-selected={tab===n.id} key={n.id} onClick={()=>setTab(n.id)} className={`flex min-h-[50px] shrink-0 items-center gap-2 rounded-t-xl border px-4 text-sm ${tab===n.id?'relative top-px border-current/15 border-b-[var(--paper)] bg-[var(--paper)] text-[var(--accent)]':'border-transparent opacity-65 hover:opacity-100'}`}><Icon name={n.icon} size={16}/>{n.name}</button>)}</div>
            <button onClick={()=>{setName('');setModal('new')}} aria-label="Add notebook tab" title="Add notebook tab" className="mb-1 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Icon name="plus" size={18}/></button>
            <button onClick={switchWidget} aria-label="Widget mode" title="Widget mode" className="mb-1 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Icon name="grid" size={18}/></button>
            <button onClick={()=>setModal('skin')} aria-label="Change appearance" title="Change appearance" className="mb-1 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5"><Icon name="palette" size={19}/></button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col rounded-b-2xl bg-[var(--paper)] p-5 shadow-[0_8px_30px_-20px_#40334830] md:overflow-hidden xl:p-6">
          {tab==='todo'?<><div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]"><Icon name="sun" size={22}/></span><div><h2 className="font-serif text-2xl">Today’s little things</h2><input type="date" value={selected} onChange={e=>e.target.value&&setSelected(e.target.value)} aria-label="Task date" className="mt-1 min-h-7 bg-transparent text-sm opacity-65"/></div></div><span className="rounded-full bg-[var(--accent)]/10 px-3 py-2 text-[12px] text-[var(--accent)]">{completed} of {dayTasks.length} completed</span></div>
          <div className="grid min-h-0 flex-1 gap-6 md:grid-cols-[1.4fr_1fr]"><section className="flex min-h-0 min-w-0 flex-col"><div className="mb-1 flex shrink-0 items-center justify-between"><h3 className="text-sm font-medium">My to-do list <span className="ml-2 opacity-40">{dayTasks.length}</span></h3><select aria-label="Filter tasks" value={filter} onChange={e=>setFilter(e.target.value)} className="min-h-11 bg-transparent text-sm opacity-65">{['All tasks','To do','Completed'].map(s=><option key={s}>{s}</option>)}</select></div><div role="region" aria-label="To-do list" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{taskList}</div><div className="shrink-0">{taskForm}</div><div className="mt-4 flex shrink-0 items-center gap-3 text-[12px] opacity-65"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--accent)]/10"><div className="h-full rounded-full bg-[var(--accent)]/60" style={{width:`${dayTasks.length?completed/dayTasks.length*100:0}%`}}/></div><span>{dayTasks.length?Math.round(completed/dayTasks.length*100):0}% of the way there</span></div></section>
          <section className="flex min-h-0 min-w-0 flex-col rounded-xl border border-[#aaa181]/20 bg-[#d9cba0]/10 p-4"><div className="flex shrink-0 items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-serif text-xl"><Icon name="book" size={18}/>A moment for me</h3><Icon name="leaf" size={18}/></div><p className="mt-3 shrink-0 text-sm leading-6 opacity-65">What’s on your mind today?</p><textarea aria-label="Daily diary" value={data.diary[selected]||''} onChange={e=>setData(d=>({...d,diary:{...d.diary,[selected]:e.target.value}}))} placeholder={'A thought, a little win, a reminder\nto be kind to yourself…'} className="mt-3 min-h-20 w-full flex-1 resize-none overflow-y-auto bg-transparent text-sm leading-8 placeholder:text-current placeholder:opacity-45 focus:outline-offset-4 md:min-h-0" style={{backgroundImage:'repeating-linear-gradient(transparent,transparent 31px, #91876b20 31px, #91876b20 32px)'}}/><div className="mt-3 flex shrink-0 items-center gap-2 text-[12px] opacity-55"><span className="size-1 rounded-full bg-current"/>Just for you. Always.</div></section></div>
          <div className="mt-5 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-4 [@media(max-height:750px)]:hidden"><p className="font-serif text-sm italic opacity-60">“Almost everything will work again if you unplug it for a few minutes, including you.”</p><span className="text-[12px] opacity-55">— Anne Lamott</span></div></>:
          tab==='calendar'?<><div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-2xl">{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div className="flex gap-1"><button className={button} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} aria-label="Previous month">‹</button><button className={button} onClick={()=>{setMonth(new Date(new Date().getFullYear(),new Date().getMonth(),1));setSelected(today)}}>Today</button><button className={button} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} aria-label="Next month">›</button><button className={`${button} bg-[var(--accent)] text-[var(--paper)]`} onClick={()=>{setEventTitle('');setModal('event')}}><Icon name="plus" size={16}/>Event</button></div></div><div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-[24px_repeat(6,minmax(44px,1fr))]">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(s=><div key={s} className="text-center text-[12px] opacity-65">{s}</div>)}{Array.from({length:42},(_,i)=>{const d=new Date(month.getFullYear(),month.getMonth(),i-month.getDay()+1);const key=dateKey(d);const events=data.events.filter(e=>e.date===key);const tasks=data.tasks.filter(t=>t.date===key&&!t.done).length;return <button key={key} aria-label={`${d.toLocaleDateString()}: ${events.length} events, ${tasks} tasks`} onClick={()=>{setSelected(key);setEventTitle('');setModal('event')}} className={`flex min-h-11 min-w-0 flex-col items-start overflow-hidden border-t border-r border-current/10 p-1 text-sm hover:bg-[var(--accent)]/10 ${d.getMonth()!==month.getMonth()?'opacity-40':''}`}><span className={`grid size-6 shrink-0 place-items-center rounded-full ${key===today?'bg-[var(--accent)] text-[var(--paper)]':''}`}>{d.getDate()}</span>{events.length>0&&<span className="w-full shrink-0 truncate rounded bg-[var(--accent)]/12 px-1 text-left text-[12px] text-[var(--accent)]">{events.length} event{events.length!==1?'s':''} · {events[0].title}</span>}{tasks>0&&<span className="shrink-0 text-[12px] opacity-60">{tasks} tasks</span>}</button>})}</div></>:
          activeNote?<section className="flex min-h-0 flex-1 flex-col"><div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-3xl">{activeNote.name}</h2><div className="flex items-center gap-3"><span className="flex items-center gap-1 text-sm opacity-55"><Icon name="check" size={15}/>Auto-saved</span><button onClick={()=>setModal('delete')} className={`${button} border border-current/20`}><Icon name="trash" size={16}/>Delete tab</button></div></div><NotebookChecklist key={activeNote.id} note={activeNote} change={items=>setData(d=>({...d,notes:d.notes.map(n=>n.id===activeNote.id?{...n,text:'',items}:n)}))}/></section>:null}
          </div>
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 py-1 text-[12px] opacity-60"><span className="hidden items-center gap-2 xl:flex"><Icon name="leaf" size={14}/>Your pace. Your space. Your little notes.</span><div className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#688971]"/>All changes saved locally<button aria-label="Open backup options" onClick={()=>setModal('backup')} className="grid size-11 place-items-center"><Icon name="download" size={15}/></button></div></footer>
          <div className="flex shrink-0 gap-2 md:hidden"><button onClick={switchWidget} className={button}><Icon name="grid"/>Widget</button><button onClick={()=>setModal('skin')} className={button}><Icon name="palette"/>Appearance</button></div>
        </main>
      </div>
    </div>}
    {message&&<div role="status" className="fixed right-4 bottom-4 flex max-w-sm items-center gap-3 rounded-xl bg-[var(--ink)] p-4 text-sm text-[var(--paper)]">{message}<button onClick={()=>setMessage('')} className="grid size-11 shrink-0 place-items-center" aria-label="Dismiss"><Icon name="close"/></button></div>}
    {modal==='new'&&<Modal title="A new little space" close={()=>setModal(null)}><form onSubmit={e=>{e.preventDefault();if(name.trim()){const id=uid();setData(d=>({...d,notes:[...d.notes,{id,name:name.trim(),text:''}]}));setTab(id);setModal(null)}}}><label className="mb-2 block text-sm" htmlFor="notebook-name">Notebook name</label><input autoFocus id="notebook-name" required maxLength={32} value={name} onChange={e=>setName(e.target.value)} placeholder="Travel plans, university, big ideas…" className={field}/><button className={`${button} mt-5 bg-[var(--accent)] text-[var(--paper)]`} type="submit">Create notebook<Icon name="plus" size={16}/></button></form></Modal>}
    {modal==='skin'&&<Modal title="Make yourself at home" close={()=>setModal(null)}><Appearance data={data} change={setData}/></Modal>}
    {modal==='delete'&&activeNote&&<Modal title={`Delete “${activeNote.name}”?`} close={()=>setModal(null)}><p className="text-sm leading-6">This removes the tab and all its notes. This can’t be undone. Export a backup first if you’d like to keep a copy.</p><div className="mt-6 flex justify-end gap-3"><button autoFocus className={`${button} border border-current/20`} onClick={()=>setModal(null)}>Keep tab</button><button className={`${button} bg-[#a32e44] text-white`} onClick={()=>{setData(d=>({...d,notes:d.notes.filter(n=>n.id!==activeNote.id)}));setTab('todo');setModal(null);setMessage('Tab deleted.')}}><Icon name="trash" size={16}/>Delete tab</button></div></Modal>}
    {modal==='backup'&&<Modal title="Keep your little notes safe" close={()=>setModal(null)}><p className="text-sm leading-6 opacity-75">Everything lives on this device, not in the cloud. Download a backup before clearing browser data or moving to another computer.</p><button className={`${button} mt-5 w-full bg-[var(--accent)] text-[var(--paper)]`} onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`little-notes-${today}.json`;a.click();URL.revokeObjectURL(url)}}><Icon name="download" size={18}/>Export backup</button><button className={`${button} mt-3 w-full border border-current/20`} onClick={()=>file.current?.click()}><Icon name="upload" size={18}/>Import backup</button><p className="mt-3 text-sm opacity-65">Import replaces your current notebook after confirmation.</p><input ref={file} type="file" accept=".json,application/json" className="hidden" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.tasks)||!Array.isArray(d.notes)||!Array.isArray(d.events)||!d.diary||!d.skin||!['accent','bg','paper','ink'].every(k=>/^#[0-9a-f]{6}$/i.test(d.skin[k]))||!d.tasks.every((t:Task)=>typeof t.text==='string'&&typeof t.date==='string'&&typeof t.done==='boolean')||!d.notes.every((n:Notebook)=>typeof n.text==='string'&&typeof n.name==='string')||!d.events.every((v:Event)=>typeof v.title==='string'&&typeof v.date==='string'&&typeof v.time==='string'))throw Error();if(confirm('Replace all current notes with this backup?')){setData(d);setTab('todo');setModal(null);setMessage('Your notebook has been restored.')}}catch{setMessage('That file is not a valid Little Notes backup.')}e.target.value=''}}/></Modal>}
    {modal==='event'&&<Modal title="Make a little plan" close={()=>setModal(null)}><form onSubmit={e=>{e.preventDefault();if(eventTitle.trim()){setData(d=>({...d,events:[...d.events,{id:uid(),title:eventTitle.trim(),date:selected,time:eventTime}]}));setEventTitle('');setModal(null)}}}><label className="block text-sm">Event name<input autoFocus required value={eventTitle} onChange={e=>setEventTitle(e.target.value)} className={`${field} mt-2`} placeholder="Something to look forward to"/></label><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-sm">Date<input required type="date" value={selected} onChange={e=>setSelected(e.target.value)} className={`${field} mt-2`}/></label><label className="text-sm">Time<input required type="time" value={eventTime} onChange={e=>setEventTime(e.target.value)} className={`${field} mt-2`}/></label></div><button type="submit" className={`${button} mt-5 bg-[var(--accent)] text-[var(--paper)]`}>Add event</button></form><div className="mt-5 space-y-2">{data.events.filter(e=>e.date===selected).map(e=><div key={e.id} className="flex items-center gap-3 rounded-lg bg-[var(--accent)]/5 px-3 text-sm"><span>{e.time}</span><span className="flex-1">{e.title}</span><button aria-label={`Delete ${e.title}`} onClick={()=>setData(d=>({...d,events:d.events.filter(v=>v.id!==e.id)}))} className="grid size-11 place-items-center"><Icon name="trash" size={16}/></button></div>)}</div></Modal>}
  </div>
}
