import {TAU,M,sides,add,mul,lerp,sub,norm} from './geometry.js'
import {sculpt,honey,sunlit,groove,cavity,clay,amber} from './ceramic.js'
// Local x runs up the arris. The horned head comes AFTER the procession.
// A smaller, unhorned mask (套兽) sleeves the projecting tip of the corner beam.
export function guardian(g,s,l,mask=false){
  const {sweep:f,thread:T,scroll:curl,bead:B,fine,ultra}=sculpt(g,s,l)
  if(!mask){
    f([[.06,.01,0,.22,.156],[.049,.197,0,.281,.183],[.067,.463,0,.286,.158],[-.045,.65,0,.21,.151],[-.081,.749,0,.136,.14]],clay)
    f([[-.057,.634,0,.09],[-.09,.485,0,.111,.144],[-.148,.283,0,.146,.146],[-.198,.071,0,.06]],amber)
  }
  const move=mask?-.707:0
  g.at(0,s*move,0,0,()=>{
    f([[.301,.597,0,.012],[.144,.624,0,.19,.162],[-.066,.697,0,.218,.197],[-.216,.716,0,.117,.173],
       [-.349,.725,0,.107,.145],[-.434,.774,0,.069,.123],[-.446,.795,0,.014,.062]],amber)
    f([[-.113,.577,0,.085,.149],[-.235,.601,0,.041,.141],[-.358,.636,0,.029,.117],[-.404,.686,0,.006]],cavity)
    f([[.04,.562,0,.114,.153],[-.132,.542,0,.091,.178],[-.272,.555,0,.05,.132],[-.382,.619,0,.027,.107],[-.423,.657,0,.004]],clay)
    f([[-.296,.709,0,.034,.121],[-.348,.768,0,.074,.126],[-.405,.819,0,.055,.101],[-.437,.841,0,.001]],honey,10)
    for(const v of sides){
      const path=p=>p.map(([x,y,z,r,t])=>[x,y,v*z,r,t])
      B(-.371,.809,.108*v,.042,.031,.016,groove,10)
      T(path([[-.418,.793,.09],[-.411,.832,.103],[-.367,.847,.115],[-.329,.805,.127],[-.314,.763,.131]]),.015,honey)
      B(-.144,.79,.158*v,.079,.049,.044,groove)
      B(-.151,.793,.185*v,.052,.041,.035,honey)
      B(-.171,.793,.214*v,.025,.031,.012,cavity)
      f(path([[-.252,.819,.105,.014],[-.177,.852,.184,.039],[-.09,.849,.201,.03],[.007,.896,.168,.012],[.026,.94,.139,0]]),clay)
      T(path([[-.24,.844,.118],[-.16,.875,.187],[-.089,.866,.209],[.018,.913,.156]]),.011,honey)
      T(path([[-.22,.763,.156],[-.157,.742,.19],[-.09,.751,.199],[-.036,.798,.197]]),.012,honey)
      f(path([[-.42,.693,.087,.005],[-.341,.681,.143,.021],[-.206,.652,.18,.031],[-.1,.669,.211,.021],[-.03,.714,.219,.003]]),honey)
      f(path([[-.397,.636,.073,.006],[-.316,.598,.131,.017],[-.171,.582,.177,.024],[-.07,.602,.201,.012],[-.015,.66,.215,.002]]),honey)
      if(!mask)f(path([[-.034,.804,.086,.063],[.05,.907,.095,.049],[.147,1.017,.111,.033],
        [.136,1.151,.135,.022],[.023,1.239,.158,.016],[-.157,1.218,.181,.002]]),honey,10,3)
      if(l){
        for(let i=0;i<5;i++){
          const x=-.355+i*.044,y=.684-.014*i,z=.118+.014*i
          f(path([[x,y,z,.015],[x-.013,y-(i===2?.069:.036),z+.004,0]]),sunlit,6)
        }
        curl(-.029,.695,.217,.058,v,.016,amber,-1.61)
        curl(.051,.634,.204,.051,v,.019,honey,1.56,-1)
        curl(-.04,.578,.19,.042,v,.012,honey,2)
      }
      if(mask){
        for(let j=0;j<5;j++)T(path([[.23,.78-.05*j,.157],[.164,.712-.05*j,.183],[.094,.711-.05*j,.203],[.028,.759-.052*j,.199]]),.011,j%2?honey:groove)
        continue
      }
      // Fan-shaped flame mane. Each raised rib follows the same wind-swept edge.
      f(path([[.02,.654,.073,.11,.111],[.179,.683,.077,.199,.117],[.387,.821,.064,.19,.109],
        [.463,.987,.057,.136,.064],[.594,1.132,.041,.041,.048],[.532,1.208,.031,0]]),amber)
      if(l)for(let j=0;j<8;j++){
        const u=j/7
        const points=path([[.004,.777-.23*u,.174],[.164,.825-.282*u,.207],[.265+.084*u,.916-.308*u,.201],[.337+.154*u,1.072-.341*u,.167],[.486+.114*u,1.138-.226*u,.112],[.53+.063*u,1.201-.143*u,.056]])
        T(points,.021,j%2?clay:honey,.14,6,2)
        if(fine)T(points.map(([x,y,z])=>[x,y-.015,z+.013*v]),.005,groove)
      }
      if(fine)for(let j=0;j<6;j++){
        const x=.073*j-.155
        T(path([[x,.059,.157],[x+.03,.251,.166],[x+.095,.358,.156],[x+.038,.461,.16],[x+.064,.58,.154]]),.009,honey)
      }
      if(fine){
        T(path([[-.271,.553,.105],[-.231,.489,.141],[-.116,.433,.164],[-.131,.322,.167],[-.081,.217,.177]]),.017,honey)
        for(let j=0;j<4;j++)T(path([[-.28,.721+.015*j,.121],[-.227,.704+.012*j,.172],[-.174,.703+.011*j,.195],[-.114,.667+.021*j,.196]]),.006,j%2?amber:clay)
      }
    }
  })
}

// Lap joints run across the arris rather than along the length of a rod.
// The two stepped fillets give the small figures a continuous bed on a curved hip.
export function hip(g,s,diag,end,length,angle,beasts){
  const n=Math.max(1,Math.round(length/(.556*s)))
  const edge=t=>diag(t*end)
  const lod=g.level
  const shape=[[.185,-.216],[.227,-.146],[.204,-.106],[.164,-.098],[.164,.057],[.205,.064],[.206,.096],[.158,.107],[.143,.164],[.116,.207],[.068,.24],[0,.252]]
  const D=[-Math.sin(angle),0,Math.cos(angle)]
  for(let j=0;j<n;j++){
    const a=edge(j/n),b=edge((j+1)/n)
    const at=(p,z,h)=>add(add(p,mul(D,z*s)),[0,h*s,0])
    if(beasts&&j<beasts+4){
      // A glazed cloud-scroll relief runs between the two projecting fillets.
      // Follow the pitch of the individual section so the scroll does not
      // drift through the bedding at either end of the upturned corner.
      const dx=Math.hypot(b[2]-a[2],b[0]-a[0]),dy=b[1]-a[1]
      g.piece('脊侧卷草',...lerp(a,b,.5),Math.hypot(dx,dy)*.88,angle,(m,l)=>{
        const {thread:T,bead:B}=sculpt(m,s,l)
        for(const sign of sides){
          const p=(u,h,d=.169)=>[(u-.5)*dx/s,h-.021+(u-.5)*dy/s,d*sign]
          const sprig=(pts,r,col)=>T(pts.map(row=>p(...row)),r,col,.39,l===3?6:4,l>=2?2:1)
          sprig([[.012,-.021],[.092,-.03],[.197,.023],[.331,.033],[.488,-.011],[.599,-.04],[.744,-.025],[.806,.022],[.737,.038],[.674,.021],[.699,.004]],.011,honey)
          sprig([[.374,.011],[.299,-.025],[.247,-.032],[.194,-.012],[.252,.008]],.0096,amber)
          sprig([[.482,-.016],[.524,.019],[.589,.044],[.645,.038]],.011,amber)
          if(l>=2){
            sprig([[.733,-.027],[.846,-.016],[.901,.019],[.981,.029]],.0098,honey)
            B(...p(.91,-.017),.017,.015,.013,honey,6)
            B(...p(.066,.025),.013,.014,.012,amber,6)
            for(let v of [-.068,.067])sprig([[0,v],[.5,v],[1,v]],.007,amber)
          }
        }
      },s*.55,20)
    }
    for(let v of sides)for(let i=1;i<shape.length;i++){
      const [z,y]=shape[i-1],[Z,Y]=shape[i]
      const normal=(Y-y)>0?[v*(Y-y),z-Z]:[0,1]
      const k=Math.hypot(...normal)
      const N=[D[0]*normal[0]/k,normal[1]/k,D[2]*normal[0]/k]
      const tint=i===4?0xa9632c:i<2?clay:i===6?honey:i===3?groove:j%5===3?0xe79b36:amber
      g.quad(at(a,v*z,y),at(b,v*z,y),at(b,v*Z,Y),at(a,v*Z,Y),tint,M.enamel,[0,0,1,1],i===4?.84:1,N)
      if(i>7){
        const f=1-.017
        const q=lerp(a,b,f)
        g.quad(at(q,v*z*1.025,y+.001),at(b,v*z*1.025,y+.001),at(b,v*Z*1.025,Y+.001),at(q,v*Z*1.025,Y+.001),0xb9763e,M.enamel,[0,0,1,1],.84,N)
      }
      if(!j)g.tri(at(a,0,.01),at(a,v*z,y),at(a,v*Z,Y),clay,M.enamel,undefined,1,[-Math.cos(angle),0,-Math.sin(angle)])
    }
  }
  if(beasts){
    const origin=edge(0)
    g.piece('套兽',...origin,1.55*s,angle,(m,l)=>{
      const scale=s*.816
      m.at(0,-.811*s,0,0,()=>{
        m.box(.668*s,-.156*s,0,1.33*s,.34*s,.342*s,0x297675,M.beam,0,true)
        m.box(.542*s,-.176*s,0,1.087*s,.032*s,.358*s,0xdbac58,M.wood,0,true)
        guardian(m,scale,l,true)
      })
      m.rod([-.018*s,.061*s,0],[.087*s,.061*s,0],.166*s,honey,M.enamel,18)
      m.oval(-.024*s,.066*s,0,.029*s,.156*s,.156*s,clay,M.enamel,14)
      if(l>0)m.at(-.056*s,.066*s,0,Math.PI/2,()=>medallion(m,s*1.5,l))
    },s)
  }
}

// A coiling dragon relief and raised outer lip. The same boss caps the
// starter tile of the descending ridge and the ends of the eave barrels.
export function medallion(g,s,l){
  const {thread:T,bead:B,scroll:curl}=sculpt(g,s,l)
  const circle=(r,h,n=28)=>Array.from({length:n+1},(_,j)=>[r*Math.cos(j*TAU/n),r*Math.sin(j*TAU/n),h])
  T(circle(.086,.007),.009,honey,1,6,1)
  if(l<2)return
  T(circle(.071,.003),.003,groove,1,4,1)
  const body=Array.from({length:35},(_,i)=>{
    const t=i/34,a=t*TAU*1.38+.85,r=.026+.033*t
    return [Math.cos(a)*r,Math.sin(a)*r,.008,t>.83?.009*(1.-t)/.17:.01]
  })
  T(body,.009,honey,.3,7,1)
  T(body.slice(3).map(([x,y])=>[x*.91,y*.91,.016]),.002,clay,.3,4,1)
  if(l>2)for(let i=2;i<29;i+=2){
    const [x,y]=body[i],a=i*TAU/34*1.38+.85,c=Math.cos(a),k=Math.sin(a)
    T([[x-.006*c,y-.006*k,.012],[x-.006*k,y+.006*c,.019],[x+.007*c,y+.007*k,.012]],.0028,sunlit)
  }
  B(.008,.016,.014,.022,.015,.016,honey,9)
  B(-.006,.007,.021,.016,.009,.01,amber,7)
  B(-.023,-.001,.013,.008,.008,.009,sunlit,7)
  for(let v of sides){
    B(.003+v*.009,.016,.027,.004,.004,.003,groove,5)
    T([[.003+v*.01,.02,.021],[.01+v*.016,.032,.018],[.021+v*.018,.039,.014]],.004,sunlit)
    for(let j of [11,19]){
      const [x,y]=body[j],a=Math.atan2(y,x)
      const p=[x*.76+v*.018*Math.sin(a),y*.76-v*.018*Math.cos(a),.017]
      T([[x,y,.01],p,[p[0]*1.5,p[1]*1.5,.012]],.004,honey)
    }
  }
  if(l>2)for(let j=0;j<5;j++){
    const a=j*TAU/5,t=[Math.cos(a),Math.sin(a)]
    curl(.052*t[0],.052*t[1],.006,.01,1,.0027,amber,a)
  }
}

// One short run of eave ends. The face and drip extend beyond the red
// fascia. All offsets are relative to each barrel, including the nail cover.
export function eaveRun(g,points,rot,s,gap){
  const o=points[points.length>>1]
  const c=Math.cos(rot),t=Math.sin(rot)
  const offsets=points.map(([x,y,z])=>[(x-o[0])*c+(z-o[2])*t,y-o[1],(z-o[2])*c-(x-o[0])*t])
  g.piece('勾头与滴水',...o,.79+gap*points.length*.61,rot,(m,l)=>{
    const high=l>=2
    const f=high?l===3?22:14:l===1?9:6
    for(const [x,y,z] of offsets){
      m.at(x,y-.042*s,z,0,()=>{
        const r=.095*s
        if(l){
          // Close-ended barrel side, cap a short way back from the drip line.
          m.rod([0,.043*s,-.237*s],[0,0,.138*s],r,amber,M.enamel,f)
          m.rod([0,.006*s,.087*s],[0,0,.138*s],r*1.042,honey,M.enamel,f)
          if(high){
            m.lathe(0,.071*s,-.044*s,[[0,.041],[.054,.036],[.069,.032],[.081,.021],[.087,0]].map(([a,b])=>[a*s,b*s]),honey,M.enamel,10)
            m.lathe(0,.096*s,-.044*s,[[0,.044],[.008,.045],[.013,.039]].map(([a,b])=>[a*s,b*s]),clay,M.enamel,10)
          }
        }
        const N=[0,0,1],h=.138*s
        const end=t=>[r*Math.cos(t),r*Math.sin(t),h]
        for(let j=0;j<f;j++){
          const a=j*TAU/f,b=(j+1)*TAU/f
          m.tri([0,0,h],end(a),end(b),high?0xb47137:0xfab659,high?M.enamel:M.tileFace,[.5,.5,.5+.5*Math.cos(a),.5+.5*Math.sin(a),.5+.5*Math.cos(b),.5+.5*Math.sin(b)],1,N)
        }
        if(high)m.at(0,0,h,0,()=>medallion(m,s,l))
        const W=.5*gap
        // The lowest cusp of the drip tile is also the launch point for runoff.
        if(l){
          const [a,b,d,u,v]=m.tr
          ;(m.drips??=[]).push([a+W*u-.092*s*v,b-.181*s,d+W*v+.092*s*u,-v,u])
        }
        const arc=[[-.91,-.014],[-.63,-.036],[0,-.045],[.63,-.036],[.91,-.014],[.94,-.066],[.85,-.102],[.61,-.121],[.49,-.143],[.24,-.151],[0,-.181],[-.24,-.151],[-.49,-.143],[-.61,-.121],[-.85,-.102],[-.94,-.066]]
        const pt=(p,f=1,z=.087)=>[W+p[0]*W*f,(-.09+(p[1]+.09)*f)*s,z*s]
        const step=high?1:2
        for(let j=0;j<arc.length;j+=step){
          const a=arc[j],b=arc[(j+step)%arc.length],A=pt(a),D=pt(b)
          m.tri(pt([0,-.089]),A,D,high?0xcf883e:0xe9a846,high?M.enamel:M.tileFace,[.5,.5,.5+a[0]*.48,-a[1]*5.42,.5+b[0]*.48,-b[1]*5.42],.91,N)
          if(l)m.quad(A,D,pt(b,1,-.057),pt(a,1,-.057),amber,M.enamel)
          if(high)m.quad(pt(a,.98,.088),pt(b,.98,.088),pt(b,.82,.099),pt(a,.82,.099),honey,M.enamel,undefined,1,[0,.22,.97])
        }
        if(high){
          const {thread:T,bead:B}=sculpt(m,s,l)
          const width=W/s
          for(let v of sides){
            const P=(u,k)=>[width*(1+v*u),k,.1]
            T([P(.01,-.112),P(.27,-.094),P(.45,-.103),P(.683,-.076),P(.579,-.062),P(.379,-.073)],.009,honey,.31,6,2)
            T([P(.2,-.117),P(.27,-.106),P(.542,-.115),P(.691,-.089)],.005,clay)
            T([P(.024,-.095),P(.18,-.08),P(.16,-.058),P(.309,-.068)],.007,honey,.24,5,2)
          }
          B(width,-.117,.098,.017,.021,.011,sunlit,8)
          B(width,-.076,.103,.009,.011,.009,amber,7)
        }
      })
    }
  },s*.247,.93)
}


// Shallow caps are real meshes. The visible lip curls over the crest of
// each barrel and recedes in the channel between two adjacent tiles.
export function bank(g,points,rot,s,gap){
  const C=Math.cos(rot),S=Math.sin(rot)
  const q=points.map(([x,y,z])=>[x*C+z*S,y,z*C-x*S])
  for(let j=0;j<points.length-1;j+=12){
    const start=q[j],last=Math.min(points.length-1,j+12)
    const lip=q.slice(j,last+1).map(p=>sub(p,start))
    g.piece('檐口积雪',...points[j],gap*lip.length+1.07,rot,(m,l)=>{
      const count=l>=2?10:l?6:4
      let prev
      for(let index=1;index<lip.length;index++){
        const begin=lip[index-1],end=lip[index]
        for(let i=index===1?0:1;i<=count;i++){
          const p=lerp(begin,end,i/count),a=TAU*i/count,wave=.5+.5*Math.cos(a)
          const horizontal=(start[0]+p[0])*1.36+(start[2]+p[2])*3.12
          const drift=.005*Math.sin(horizontal*19.)+.009*Math.sin(horizontal*1.42)+.006*Math.sin(horizontal*2.77)
          const top=.077+wave*.044+drift
          const fore=.141-.017*(1-wave)+drift*.68
          const profile=[
            [-.435,.204+drift,.69,.45],[-.264,.161+drift,.88,.44],
            [-.13,.126+wave*.024+drift,.945,.32],[-.044,top+.022,.985,.172],
            [.053,top,1.,.045],[fore-.021,top-.012,.879,.476],
            [fore+.01,top-.039,.51,.81],[fore+.012,top-.061,-.143,.946],
            [fore-.007,top-.074,-.92,.48],[.078,.008,-1,0]]
          const row=profile.map(([z,y,u,v])=>[add(p,[0,y*s,z*s]),norm([.472*Math.sin(a),u,v])])
          if(prev)for(let k=1;k<row.length;k++){
            const quad=[prev[k-1],row[k-1],row[k],prev[k]]
            m.quad(...quad.map(p=>p[0]),0xf6fbff,M.snow,undefined,k>7?.88:1,quad.map(p=>p[1]))
          }
          prev=row
        }
      }
    },s*.252,.727)
    g.pieces.at(-1).snowOnly=true
  }
}
