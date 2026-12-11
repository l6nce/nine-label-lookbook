import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, BookmarkCheck, ChevronDown, Copy, Plus, Search, X } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { filterPieces, lookbookSummary, pieces, sections, spotlights, submissionSchema, type Piece, type Section } from '@/lib/archive';
import { readCollection, setSaved, submitPiece } from '@/lib/archive.functions';

const GUEST_KEY='archive-guest-key';
function readGuestKey() { let k=localStorage.getItem(GUEST_KEY); if(!k||!/^[0-9a-f-]{36}$/i.test(k)){ k=crypto.randomUUID(); localStorage.setItem(GUEST_KEY,k); } return k; }
const collectionQuery = (guest:string) => queryOptions({ queryKey: ['archive-collection', guest], queryFn: () => readCollection({ data:{ guest } }) });
const emptyCollection = { custom: [] as Piece[], saved: [] as string[] };
export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'ARCHIVE // 01 — Streetwear & Fashion Archive' },
    { name: 'description', content: 'Explore nine defining streetwear, hip-hop, and surfwear brands in an editorial digital clothing archive.' },
    { property: 'og:title', content: 'ARCHIVE // 01 — Streetwear & Fashion Archive' },
    { property: 'og:description', content: 'An editorial library of 2000s hip-hop, older brother core, modern streetwear, and surfwear.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Archive,
});
const swatchClass: Record<string,string> = { ink:'bg-swatch-ink', alabaster:'bg-swatch-alabaster', stone:'bg-swatch-stone', red:'bg-swatch-red', denim:'bg-swatch-denim', olive:'bg-swatch-olive', pink:'bg-swatch-pink' };

function Archive() {
  const [guest, setGuest] = useState<string|null>(null);
  useEffect(() => { setGuest(readGuestKey()); }, []);
  const { data = emptyCollection } = useQuery({ ...collectionQuery(guest ?? ''), enabled: !!guest });
  const queryClient = useQueryClient();
  const toggleFn = useServerFn(setSaved), submitFn = useServerFn(submitPiece);
  const [filter, setFilter] = useState<'All Archives'|Section>('All Archives');
  const [search, setSearch] = useState(''); const [brand, setBrand] = useState<string|null>(null); const [selected, setSelected] = useState<Piece|null>(null);
  const [lookbook, setLookbook] = useState(false); const [submitting, setSubmitting] = useState(false);
  const all = useMemo(() => [...pieces, ...data.custom], [data.custom]);
  const visible = filterPieces(all, filter, search).filter(p => !brand || p.id===brand); const brandName = pieces.find(p=>p.id===brand)?.brand;
  function chooseBrand(p: Piece) { setFilter('All Archives'); setSearch(''); setBrand(p.id); }
  function clearBrand() { setBrand(null); setFilter('All Archives'); setSearch(''); } const saved = all.filter(p => data.saved.includes(p.id));
  const toggle = useMutation({ mutationFn: (v:{id:string; saved:boolean}) => toggleFn({ data:{ ...v, guest: guest! } }), onSuccess: (_r,v) => { queryClient.invalidateQueries({queryKey:['archive-collection']}); toast(v.saved ? 'Saved to lookbook' : 'Removed from lookbook'); }, onError: e => toast.error(e.message) });
  const create = useMutation({ mutationFn: (v: ReturnType<typeof submissionSchema.parse>) => submitFn({data:{ ...v, guest: guest! }}), onSuccess: () => { queryClient.invalidateQueries({queryKey:['archive-collection']}); setSubmitting(false); toast('Piece added to the archive'); }, onError: e => toast.error(e.message) });
  const isSaved = (p:Piece) => data.saved.includes(p.id);
  async function copySummary() { await navigator.clipboard.writeText(lookbookSummary(saved)); toast('Lookbook summary copied'); }
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const r=submissionSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget))); if(!r.success) { toast.error(r.error.issues[0]?.message ?? 'Check the form'); return; } create.mutate(r.data); }

  return <main className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur"><div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3 md:px-8">
      <a href="/" className="meta mr-auto text-xs font-bold text-foreground">ARCHIVE // 01</a>
      <label className="relative order-3 w-full md:order-none md:w-80"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground"/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search the archive" className="pl-9 meta"/></label>
      <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="meta order-4 md:order-none"><span>Brands Index</span><ChevronDown/></Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-72 rounded-none border-border bg-background p-0 shadow-none">{sections.map((section,i)=><DropdownMenuGroup key={section}>{i>0 && <DropdownMenuSeparator className="m-0"/>}<DropdownMenuLabel className="meta px-4 pb-1 pt-3 text-muted-foreground">{section}</DropdownMenuLabel>{pieces.filter(p=>p.section===section).map(p=><DropdownMenuItem key={p.id} onSelect={()=>chooseBrand(p)} className="rounded-none px-4 py-2 font-display text-xl">{p.brand}</DropdownMenuItem>)}</DropdownMenuGroup>)}</DropdownMenuContent></DropdownMenu>
      <Button variant="ghost" className="meta" onClick={()=>setLookbook(true)}><BookmarkCheck/>Saved Lookbook <span className="border px-1.5">{saved.length}</span></Button>
      <Button className="meta" onClick={()=>setSubmitting(true)}><Plus/>Submit Piece</Button>
    </div></header>
    <section className="mx-auto grid max-w-[1500px] gap-8 border-x px-4 py-14 md:grid-cols-12 md:px-8 md:py-24">
      <p className="meta text-muted-foreground md:col-span-3">Digital clothing library<br/>Vol. 01 — Nine pieces</p>
      <h1 className="font-display text-6xl leading-[.9] md:col-span-7 md:text-[8rem]">The clothing <em>archive</em>.</h1>
      <p className="max-w-xs self-end text-sm leading-6 text-muted-foreground md:col-span-2">Four chapters of dressing loud, loose, and with intent.</p>
    </section>
    <nav aria-label="Archive sections" className="mx-auto max-w-[1500px] overflow-x-auto border-y px-4 py-4 md:px-8"><div className="flex min-w-max gap-2">{(['All Archives',...sections] as const).map(s=><Button variant="archiveTab" key={s} onClick={()=>{setFilter(s);setBrand(null);}} data-active={filter===s} aria-pressed={filter===s}>{s}</Button>)}</div></nav>
    {brandName && <div className="mx-auto flex max-w-[1500px] items-center gap-3 border-x border-b px-4 py-3 md:px-8"><span className="meta border border-foreground px-3 py-1.5">Brand: {brandName}</span><Button variant="ghost" size="sm" className="meta" onClick={clearBrand}><X/>Clear / Show All</Button></div>}
    {filter!=='All Archives' && <section className="mx-auto grid max-w-[1500px] gap-6 border-x border-b px-4 py-8 animate-in fade-in md:grid-cols-[1fr_2fr_1fr] md:px-8"><h2 className="font-display text-5xl">{filter}</h2><p className="text-sm leading-6 text-muted-foreground">{spotlights[filter].overview}</p><p className="meta self-end text-foreground">{spotlights[filter].brands}</p></section>}
    <section className="mx-auto grid max-w-[1500px] border-l sm:grid-cols-2 lg:grid-cols-3">{visible.map((p,i)=><Button variant="archiveCard" key={p.id} onClick={()=>setSelected(p)} className="group p-4 md:p-6"><div className="mb-4 flex justify-between meta text-muted-foreground"><span>{String(i+1).padStart(2,'0')}</span><span>{p.section}</span></div><div className="aspect-[4/5] overflow-hidden bg-muted">{p.image ? <img src={p.image} alt={`${p.brand} archive`} className="archive-image size-full object-cover group-hover:scale-[1.035] group-hover:grayscale-0"/> : <div className="grid size-full place-items-center font-display text-5xl">{p.brand}</div>}</div><div className="mt-5 flex items-start justify-between"><div><h3 className="font-display text-4xl">{p.brand}</h3><p className="meta mt-2 text-muted-foreground">{p.era}</p></div><ArrowUpRight className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"/></div></Button>)}
      {!visible.length && <p className="col-span-full border-b border-r p-16 text-center meta text-muted-foreground">No archived pieces match.</p>}</section>
    <Sheet open={!!selected} onOpenChange={o=>!o&&setSelected(null)}><SheetContent className="w-full overflow-y-auto sm:max-w-xl">{selected && <><SheetHeader><p className="meta text-muted-foreground">{selected.section}</p><SheetTitle className="font-display text-6xl font-normal">{selected.brand}</SheetTitle><SheetDescription>{selected.era}</SheetDescription></SheetHeader>{selected.image && <img src={selected.image} alt={`${selected.brand} archive`} className="my-6 max-h-[55vh] w-full object-contain bg-muted"/>}<dl className="border-t">{[['Era',selected.era],['Signature',selected.signature],['Fit',selected.fit]].map(([k,v])=><div key={k} className="grid grid-cols-[110px_1fr] border-b py-4"><dt className="meta text-muted-foreground">{k}</dt><dd className="text-sm">{v}</dd></div>)}</dl><div className="my-6 flex gap-2">{selected.colors.map(c=><span key={c} title={c} className={`size-8 border ${swatchClass[c] ?? 'bg-muted'}`}/>)}</div><Button disabled={toggle.isPending} className="w-full meta" onClick={()=>toggle.mutate({id:selected.id,saved:!isSaved(selected)})}>{isSaved(selected)?'Remove from Lookbook':'Save to Lookbook'}</Button></>}</SheetContent></Sheet>
    <Sheet open={lookbook} onOpenChange={setLookbook}><SheetContent className="w-full overflow-y-auto sm:max-w-md"><SheetHeader><SheetTitle className="font-display text-5xl font-normal">Saved Lookbook</SheetTitle><SheetDescription>{saved.length} curated pieces</SheetDescription></SheetHeader><div className="my-6 border-t">{saved.map(p=><Button variant="archiveCard" key={p.id} onClick={()=>{setLookbook(false);setSelected(p);}} className="flex w-full justify-start gap-4 border-r-0 px-0 py-4">{p.image && <img src={p.image} alt="" className="size-16 object-cover"/>}<span><b className="font-display text-2xl font-normal">{p.brand}</b><br/><span className="meta text-muted-foreground">{p.section}</span></span></Button>)}{!saved.length && <p className="py-10 text-sm text-muted-foreground">Open any piece to save it here.</p>}</div><Button disabled={!saved.length} onClick={copySummary} className="w-full meta"><Copy/>Copy Summary</Button></SheetContent></Sheet>
    <Dialog open={submitting} onOpenChange={setSubmitting}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle className="font-display text-4xl font-normal">Submit a piece</DialogTitle><DialogDescription>Add a custom item to one of the four archive sections.</DialogDescription></DialogHeader><form onSubmit={submit} className="grid gap-4">{[['brand','Brand / piece name'],['era','Era'],['fit','Fit']].map(([n,l])=><div key={n} className="grid gap-2"><Label htmlFor={n}>{l}</Label><Input id={n} name={n} required/></div>)}<div className="grid gap-2"><Label htmlFor="section">Section</Label><select id="section" name="section" className="h-9 border bg-background px-3 text-sm">{sections.map(s=><option key={s}>{s}</option>)}</select></div><div className="grid gap-2"><Label htmlFor="signature">Signature garment notes</Label><Textarea id="signature" name="signature" required/></div><div className="grid gap-2"><Label htmlFor="image">Image link (optional)</Label><Input id="image" name="image" type="url" placeholder="https://"/></div><Button disabled={create.isPending} className="meta">Add to Archive</Button></form></DialogContent></Dialog>
  </main>;
}
