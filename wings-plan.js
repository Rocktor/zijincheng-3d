// 南为 +Z。正殿和后殿共用中线。除《核对录》逐项注明者，坐标、分间、
// 梁高、出檐由地图轮廓及实景拟合。前后殿、两庑、门不能共用一组柱距。
const pair=(a,b,c)=>[a,b,c,b,a]
const fit=(w,a)=>a.map(v=>v*w/a.reduce((s,n)=>s+n,0))
const front=(w,d,eave,height,radius,scale,spans,edge,beasts=7)=>({
 w,d,n:fit(w,spans),m:fit(d,[4.69,5.21,4.69]),eave,height,radius,scale,
 kind:'gable',edge,plinth:.112,beasts,ornament:scale*2.55,portico:false,
 roofW:w+edge*2,roofD:d+edge*2
})
export const paired=[
 {id:16,name:'武英殿',rear:'敬思殿',x:-220.43,z:287.31,z2:257.86,step:1.53,
   hall:front(33.4,15.35,7.63,15.37,.359,.736,pair(173,178,271),2.832),
   bed:front(31.14,13.15,7.38,14.031,.322,.713,pair(163,173,239),2.721),
   walk:10.82,entry:298.38,gap:3.71,neck:11.79,wing:30.88,
   gate:{id:41,name:'武英门',sign:44,x:-221.69,z:336.81,w:30.4,d:11.7,edge:2.772,
     beams:fit(30.4,pair(161,186,266)),eave:7.633,r:.358,s:.745,height:14.26,
     top:17.835,deck:14.74,stair:4.33,pos:9.172,ctr:6.029,run:4.352,ramp:2.95},
   flanks:[[-251.75,315.71,'焕章殿'],[-192.87,316.03,'凝道殿']]},
 {id:17,name:'文华殿',rear:'主敬殿',x:186.51,z:291.37,z2:261.92,step:1.605,
   hall:front(30.08,13.96,7.291,14.493,.351,.721,pair(115,124,177),2.74),
   bed:front(28.78,12.398,7.11,13.386,.341,.681,pair(115,124,177),2.732),
   walk:10.021,entry:302.748,gap:3.46,neck:10.615,wing:31.511,
   gate:{id:42,name:'文华门',sign:45,x:186.48,z:336.12,w:29.1,d:11.612,edge:2.577,
     beams:fit(29.1,pair(129,156,205)),eave:7.472,r:.335,s:.738,height:13.625,
     top:17.51,deck:14.76,stair:3.381,pos:9.588,ctr:5.968,run:4.375,ramp:2.508},
   flanks:[[159.81,314.12,'集义殿'],[212.26,315.34,'本仁殿']]}
]
// Nine bays. Both halls meet across the *inner five*, not a free-standing
// roof over a strip of paving. Photo vp3464 confirms the narrow outer bays.
const x9=fit(46.41,[58,91,94,128,151,128,94,91,58])
export const ritual={
 id:23,x:181.96,z:-161.74,z2:-191.72,step:1.958,name:'奉先殿',rear:'奉先殿后殿',
 hall:{...front(46.41,24.41,7.829,20.053,.376,.805,x9,2.922),n:x9,m:[5.47,6.735,6.735,5.47],
    double:true,kind:'hip',rise:1.827,upper:[40.14,17.58],crownW:46.286,crownD:23.17,
    portico:true,plinth:.143,below:7,beasts:9,ornament:2.523},
 bed:{...front(46.41,14.04,7.624,14.922,.35,.787,x9,2.867),n:x9,m:[7.02,7.02],kind:'hip'},
 entry:-147.91,walk:x9.slice(2,7).reduce((a,b)=>a+b),gap:3.323,neck:40
}
export const deckWidth=p=>p.hall.w+(p.id===23?4.782:4.26)
export const deckRear=p=>p.z2-p.bed.d/2-(p.id===23?1.87:1.66)
export const frontEdge=p=>p.entry+(p.id===23?12:p.id===17?4.19:4.33)
