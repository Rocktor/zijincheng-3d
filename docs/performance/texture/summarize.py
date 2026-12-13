"""Summarize all before/after starts, including slower or unsuccessful runs."""
import collections,csv,json,pathlib,re,sys,statistics
src=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "runs")
tags=sys.argv[2:] or ['stage','quiet']
rows=collections.defaultdict(list)
pairs={}
for tag in tags:
    for path in sorted(src.glob(tag+'_*.json')):
        m=re.fullmatch(re.escape(tag)+r'_(before|after)_mobile_4g_wanchun_well_(\d+)(_warm)?',path.stem)
        if not m:continue
        d=json.loads(path.read_text())
        key=(tag,m[2],bool(m[3]))
        assert d.get('hash')=='#wanchun/well' and d.get('exact') and not d['warnings'],path
        assert d.get('transferError',1)<1e-6,path
        assert d['finalPaint'] and d['changed'] and d['paint'],path
        flags=d['marks']
        t=[d['paint'],d['changed'],flags['opening-art']-flags['opening-letter'],flags['opening-art'],flags['high-render']-flags['opening-art'],d['finalPaint']-flags['high-render'],d['finalPaint']]
        rows[(key[-1],m[1])].append(t)
        pairs.setdefault(key,{})[m[1]]=t
if not rows:raise SystemExit('No paired recordings')
assert all(set(row)=={'before','after'} for row in pairs.values())
writer=csv.writer(sys.stdout,lineterminator='\n')
writer.writerow(['cache','variant','n','paint','changed','letter_to_maps','maps_ready','maps_to_submit','submit_to_composite','composite','min_composite','max_composite'])
for warm in [False,True]:
    for variant in ['before','after']:
        g=rows.get((warm,variant))
        if not g:continue
        writer.writerow(['warm' if warm else 'cold',variant,len(g),*[round(statistics.median(k)) for k in zip(*g)],min(v[-1]for v in g),max(v[-1]for v in g)])
