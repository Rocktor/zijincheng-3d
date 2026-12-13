"""Verify the paired weak-link JSON samples and summarize recorded times."""
import argparse,csv,json,pathlib,re,sys
parser=argparse.ArgumentParser()
parser.add_argument('--root',default='runs')
parser.add_argument('--notes',default='pair')
args=parser.parse_args()
pattern=re.compile(re.escape(args.notes)+r'_(before|after)_mobile_(4g|high|cliff|train)_wanchun_well_0(_warm)?')
cases={}
for file in sorted(pathlib.Path(args.root).glob(args.notes+'_*.json')):
    m=pattern.fullmatch(file.stem)
    if not m:continue
    version,network,warm=m.groups()
    d=json.loads(file.read_text())
    assert d['hash']=='#wanchun/well' and d['exact'],file
    assert d['paint'] and d['changed'] and d['paint']<=d['changed'],file
    assert d['full'] and d['finalPaint'] and d['full']<=d['finalPaint'],file
    error=d.get('transferError')
    assert error is not None and error<.000001,file
    cases[network,bool(warm),version]=[d[k] for k in ['paint','changed','full','finalPaint']]+[error,len(d['served']),len(d['warnings'])]
writer=csv.writer(sys.stdout,lineterminator='\n')
writer.writerow(['profile','cache','version','paint','changed','full','finalPaint','cameraError','requests','warnings'])
if not cases:raise SystemExit('No matching paired samples')
for net,repeat in [('4g',False),('4g',True),('high',False),('cliff',False),('train',False)]:
    for v in ['before','after']:
        data=cases.get((net,repeat,v))
        if data:writer.writerow([net,'warm' if repeat else 'cold',v,*data])
