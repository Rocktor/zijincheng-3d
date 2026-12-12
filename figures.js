import {sides,M,C} from './geometry.js'

// Local -X looks down the ridge. Measurements below are sculptural approximations.
// The order follows the Palace Museum glossary for the Hall of Supreme Harmony.
export const procession=['骑凤仙人','龙','凤','狮子','天马','海马','狻猊','押鱼','獬豸','斗牛','行什']
const ochre=0xcc802a,amber=0xe9972c,light=0xffbd47,brown=0x925122,clay=0xf8a436
export function figure(g,p,angle,s,num){
  const [x,y,z]=p
  const V=(x,y,z=0)=>[s*x,s*y,s*z]
  const ball=(x,y,z,a,b,c,col=clay,n=7)=>g.oval(x*s,y*s,z*s,a*s,b*s,c*s,col,M.enamel,n)
  const cone=(u,v,w,end=w,col=amber,n=6)=>g.rod(V(...u),V(...v),w*s,col,M.enamel,n,end*s)
  const stroke=(path,w,col=light)=>g.line(path.map(a=>V(...a)),w*s,col,M.enamel,5)
  g.at(x,y,z,angle,()=>{
    cone([-.28,-.043],[.28,.039],.123,.124,ochre,9)
    if(!g.macro){
      const head=num===0||num===10?.57:.462
      ball(0,.269,0,.164,.19,.096,clay,5)
      cone([-.04,.22],[-.088,head],.099,.068)
      ball(-.112,head,0,.087,.075,.077,light,5)
      cone([.092,.25],[.154,num===2?.59:.411],.051,.012)
      return
    }
    const eyes=(X,Y,Z)=>{
      for(const v of sides){
        ball(X,Y,Z*v,.027,.023,.017,light,6)
        ball(X-.008,Y,(Z+.009)*v,.013,.014,.012,brown,5)
        cone([X-.033,Y+.021,Z*v],[X+.056,Y+.04,(Z-.01)*v],.012,.006,light)
      }
    }
    function wings(x,y,scale){
      for(const v of sides){
        for(let j=0;j<5;j++){
          const k=j*.023*scale,t=.108*v*scale
          const A=[x+k*.36,y-k*.55,t*.72],B=[x+.092*scale+k,y+.109*scale-k*.77,t*1.29]
          const D=[x+.148*scale+k*.95,y+.23*scale-k,t*1.19]
          cone(A,B,.036*scale,.031*scale,j%2?amber:clay)
          cone(B,D,.032*scale,.005*scale,light)
        }
      }
    }
    if(num===0||num===2){
      // The immortal's phoenix and the second, taller bird have very different tails.
      const first=num===0
      const head=first?.422:.545
      ball(-.016,.222,0,.168,.12,.083)
      cone([-.102,.209],[-.159,head],.086,.044)
      ball(-.162,head,0,.068,.062,.06,clay,9)
      cone([-.198,head],[-.27,head-.027],.039,.008,light)
      for(let i=0;i<3;i++)cone([-.158+i*.022,head+.03],[-.187+i*.044,head+.089-i*.012],.021,.006)
      eyes(-.183,head+.013,.05)
      for(let v of sides){
        cone([-.064,.224,.047*v],[-.089,.09,.053*v],.037,.025)
        ball(-.092,.103,.048*v,.053,.024,.031)
      }
      for(let f=-2;f<=2;f++){
        const y=first?.455:.653,h=y-f*f*.016
        const t=f*.024
        cone([.041,.232,0],[.183,.307,t],.048,.03)
        cone([.183,.307,t],[.209,h-.03,t],.032,.014,clay)
        cone([.209,h-.036,t],[.171,h,t],.017,.004,light)
      }
      if(first){
        // The clasped arms, robe folds and wing tips are independent of the head.
        g.lathe(.022*s,0,0,[[.239,.107],[.38,.096],[.481,.065],[.507,.054],[.528,.036]].map(([y,r])=>[y*s,r*s]),amber,M.enamel,10,.92)
        for(const v of sides){
          cone([.033,.336,.049*v],[-.094,.326,.097*v],.052,.039)
          cone([-.094,.326,.097*v],[-.083,.157,.085*v],.036,.018)
          cone([.023,.458,.056*v],[-.067,.382,.077*v],.046,.044)
          cone([-.067,.381,.077*v],[-.086,.452,.026*v],.045,.019,light)
          stroke([[.05,.466,.06*v],[.008,.411,.085*v],[-.078,.37,.083*v]],.009)
        }
        ball(.01,.581,0,.065,.081,.062,light,10)
        ball(-.044,.563,0,.027,.036,.042)
        ball(.017,.644,0,.078,.037,.074,amber,9)
        cone([.013,.651],[.06,.703],.043,.02,ochre)
        cone([-.058,.536],[-.104,.456],.038,.009)
        eyes(-.031,.585,.042)
      }else wings(-.079,.264,.953)
      return
    }
    if(num===10){
      // Hangshi sits upright with two wings and a short staff.
      ball(.023,.316,0,.117,.154,.083)
      ball(.015,.449,0,.105,.088,.104,amber)
      ball(-.018,.567,0,.084,.097,.085,light,10)
      ball(-.082,.535,0,.071,.053,.067)
      eyes(-.071,.578,.056)
      for(let v of sides){
        cone([.033,.241,.065*v],[-.072,.259,.111*v],.061,.05)
        cone([-.072,.259,.111*v],[-.085,.094,.096*v],.045,.025)
        cone([.014,.44,.079*v],[-.068,.345,.121*v],.04,.031)
        cone([-.068,.345,.121*v],[-.133,.364,.018*v],.032,.022,light)
        cone([.043,.594,.052*v],[.067,.668,.072*v],.03,.009)
        ball(-.101,.085,.094*v,.061,.024,.035)
      }
      cone([-.122,.073],[-.167,.459],.021,.019,ochre)
      ball(-.163,.443,0,.039,.044,.041)
      wings(.021,.361,1.005)
      return
    }
    const dragon=num===1,horse=num===4||num===5,fish=num===7
    const lion=num===3||num===6,bull=num===9
    const H=horse?.529:fish?.451:lion?.471:.506
    const X=horse?-.121:lion?-.096:-.125
    const neck=horse?.059:lion?.11:.096
    ball(.044,.233,0,.153,.131,.098)
    ball(-.043,.312,0,.122,.126,.101)
    cone([-.014,.28],[X,H],.114,neck)
    ball(X,H,0,horse?.079:.101,lion?.102:.079,lion?.096:.079,clay,9)
    if(horse){
      cone([X-.01,H+.015],[X-.104,H-.081],.064,.045,light)
      ball(X-.102,H-.076,0,.047,.041,.047)
      for(let j=0;j<7;j++)cone([X+.027+.024*j,H-.032*j],[X+.074+.024*j,H+.053-.033*j],.027,.003)
    }else{
      const length=fish||dragon?.148:.113
      ball(X-.078,H-.019,0,length*.675,.044,.067,light)
      ball(X-length,H-.012,0,.035,.035,.068)
      ball(X-.08,H-.067,0,length*.645,.021,.063,ochre)
      cone([X-.09,H-.073],[X-.088,H-.145],.037,.007)
    }
    eyes(X-.045,H+.017,horse?.059:.077)
    for(let v of sides){
      const Z=.066*v
      // Knees and feet rest on the glazed ridge, with moulded relief on the haunches.
      ball(.096,.184,Z,.081,.099,.055)
      cone([-.075,.304,Z],[-.103,.104,Z],.05,.023,amber)
      ball(-.126,.093,Z,.058,.027,.029,light)
      ball(.064,.115,Z,.076,.031,.032)
      cone([X+.024,H+.035,Z*.63],[X+.067,H+.116,Z],.029,.008)
      if(lion){
        for(let j=-2;j<=3;j++){
          let a=j*.705
          ball(X+.102*Math.cos(a),H+.106*Math.sin(a),.055*v,.048,.051,.043,j%2?amber:light,6)
        }
      }
      if(bull||dragon){
        const a=[X+.079,H+.1,.087*v]
        cone([X,H+.034,Z*.62],a,.025,.019)
        cone(a,[X+.136,H+.152,.072*v],.019,.002,light)
        if(dragon)cone(a,[X+.074,H+.156,.111*v],.012,.002)
      }
      if(fish||dragon||bull){
        for(let i=0;i<5;i++){
          const z=(i<2?.093:.106)*v,x=-.113+.035*i,y=.397-i*.051
          stroke([[x-.023,y,z],[x,y-.018,z],[x+.027,y+.003,z]],.008)
        }
      }
    }
    if(num===8)cone([X-.047,H+.052],[X-.117,H+.183],.036,.002,light)
    if(num===4)wings(.008,.264,.764)
    if(num===5||fish)for(let v of sides)for(let i=0;i<3;i++){
      cone([.016,.291,.073*v],[.136+i*.03,.433-i*.035,.115*v],.031,.003)
    }
    const tail=fish?.51:horse?.415:.341
    stroke([[.105,.19],[.191,.213],[.215,.293],[.19,tail],[.145,tail+.013]],.024,clay)
    if(dragon||fish)for(let j=0;j<4;j++)cone([.18,tail-.04],[.114+.041*j,tail+.089-.013*j],.021,.002,light)
    else ball(.131,tail,0,.032,.035,.031,ochre)
  })
}

