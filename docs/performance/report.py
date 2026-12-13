"""Aggregate completed cold paired captures without excluding slow trials."""
import json,math,re,pathlib,statistics
from collections import defaultdict
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--notes',default='quick21')
parser.add_argument('--root',default='runs')
parser.add_argument('--net',default='4g')
args=parser.parse_args()
root=pathlib.Path(args.root)
def med(numbers):return round(statistics.median(numbers))
def p90(numbers):return sorted(numbers)[math.ceil(len(numbers)*.9)-1]
def row(files):
 values=[]
 for p in files:
  d=json.loads(p.read_text())
  assert d['paint'] and d['changed'],p
  assert d['preview'] in ['WebGL 2','Depth rasterizer']
  values.append(d)
 def col(key):return [d[key]for d in values]
 return [len(values),*(f(col(k)) for k in ['paint','changed']for f in [med,p90,max]),sum(x<=1000 for x in col('changed'))]
groups=defaultdict(list)
for p in sorted(root.glob(args.notes+'_*.json')):
 m=re.fullmatch(re.escape(args.notes)+r'_(before|after)_mobile_'+re.escape(args.net)+r'_(.+)_([0-9]+)',p.stem)
 if not m:continue
 for key in (m[2],'all'):groups[(m[1],key)].append(p)
print('version,shot,count,paint_median,paint_p90,paint_slowest,touch_median,touch_p90,touch_slowest,within_1000')
for key,files in sorted(groups.items()):
 print(','.join(str(x)for x in [*key,*row(files)]))
