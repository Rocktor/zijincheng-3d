"""Gilded xiezhi of Tianyi Men. Run python3 tools/xiezhi.py [resolution].

Modelled in axial sections with subtractive detail. The profile and scale
are interpretations of Zhou Qian, Beijing Archives, issue 9, 2018 and
Palace Museum views 3299 (looking north and to either side).
The paper gives approximate length 1.30 m, width .35 m, height 1.35 m.
The width's endpoints are unspecified. It is used for the barrel here;
the spread of the toes and whiskers is estimated from frontal pictures.
The pair share a sculpture and have separate wear in world coordinates.
"""
from math import pi,sin,cos,sqrt
import sys
import numpy as np
import carving as c
from carving import bounds,blend,oval,path,curl,extract,bake,pack
from metalcraft import loft,curve,surface

sides=(-1,1)
def line(s,points,k=.004,cut=False):
    curve([(x*s,y,z,r) for x,y,z,r in points],k,cut)
def ornament(s,points,r=.005,offset=0,cut=False,axis=0):
    # Lay an incised or raised pattern onto the existing curved flank.
    a=[]
    for i,t in enumerate(points):
        u,y,*w=t
        p=surface(axis,[0,y,u] if axis==0 else [u*s,y,0],s if axis==0 else 1)
        if p is None:continue
        p[axis]+=offset*(s if axis==0 else 1)
        if a and np.linalg.norm(a[-1][:3]-p)>.047:
            if len(a)>1:path(a,.0017,cut)
            a=[]
        a.append((*p,w[0] if w else r))
    if len(a)>1:path(a,.0019,cut)

def trunk():
    # Side silhouette flows in one continuous curve from the spine, over
    # the shoulder to the narrow throat. A second loft carries the belly.
    loft([(-.388,.181,.066,.056),(-.364,.178,.115,.106),(-.3,.191,.148,.174),
          (-.197,.222,.148,.203),(-.064,.286,.139,.227),(.027,.357,.143,.235),
          (.128,.46,.168,.245),(.164,.482,.174,.258),(.219,.533,.158,.24),
          (.27,.546,.15,.204),(.308,.561,.122,.149),(.338,.567,.043,.073)],2,.027)
    loft([(.39,.166,.131,.122),(.486,.182,.159,.158),(.573,.201,.163,.16),
          (.657,.218,.152,.154),(.742,.239,.138,.144),(.816,.262,.128,.15),
          (.898,.292,.136,.141),(.969,.317,.129,.114)],1,.037)
    # The chest is mostly smooth with a few faint transverse creases.
    for i in range(6):
        y=.327+.061*i
        a=surface(2,[0,y,0])
        if a is None:continue
        for t in (-1,1):
            ornament(t,[(x,y+.018*(x/.118)**2) for x in np.linspace(0,.122,13)],.0047,.0008,True,2)
    for t in (-1,1):
        for x in [.012,.072,.103]:
            ornament(t,[(x+.007*sin(v*4),.328+.285*v) for v in np.linspace(0,1,26)],.0037,.0009,True,2)
    # Six ribs on each flank and a low scalloped ridge along the back.
    for s in sides:
        for j in range(6):
            z=-.02-.041*j;y=.565-.035*j
            ornament(s,[(z+.084*t,y-.145*t,.003+.01*sin(pi*t)**.6) for t in np.linspace(0,1,15)],.006,-.002)
            ornament(s,[(z-.014+.084*t,y-.145*t) for t in np.linspace(0,1,16)],.0041,.0005,True)
    Z=[.093-j*.029 for j in range(17)]
    rib=[surface(1,[0.,0.,z]) for z in Z]
    for j,(z,p) in enumerate(zip(Z,rib)):
        if p is None:continue
        y=p[1]-.013
        f=(1-.49*j/16)
        curve([(0,y-.018,z+.006,.019*f),(0,y+.011*f,z-.002,.015*f),
               (0,y+.014*f,z-.021*f,.009*f),(0,y+.009*f,z-.046*f,.001)],.002)
    # A flat, raised edge follows the flame on the shoulder.
    for s in sides:
        line(s,[(.036,.731,.354,.009),(.098,.68,.327,.009),(.135,.686,.28,.011),
          (.145,.696,.196,.012),(.131,.705,.115,.011),(.094,.742,.102,.006)],.005)
def foot(s,rear):
    x,z=(.205,.012) if rear else (.215,.348)
    # Four long claws fan over the plinth. The small side talon turns
    # back towards the fetlock. Each has a hooked tip and raised root.
    oval(s*x,.053,z,.075,.061,.101,.012)
    for i in range(4):
        d=i-1.5
        a=.029*d;b=.066*d
        Z=z+.142-.017*(abs(d)-.5)
        line(s,[(x+a*.5,.052,z+.021,.044),(x+a,.056,z+.047,.039),
          (x+b*.84,.057,Z-.032,.024),(x+b,.068,Z,.024)],.0037)
        line(s,[(x+b,.068,Z-.004,.02),(x+b*1.049,.063,Z+.017,.017),
          (x+b*1.117,.047,Z+.028,.013),(x+b*1.104,.018,Z+.031,.009),
          (x+b*1.03,-.006,Z+.024,.0048)],.0027)
        line(s,[(x+b-.019,.074,Z+.012,.0037),(x+b,.087,Z+.011,.0058),
          (x+b+.019,.072,Z+.012,.0037)],.0017,True)
    line(s,[(x+.027,.065,z-.007,.034),(x+.067,.049,z-.064,.021),
      (x+.084,.04,z-.089,.014),(x+.085,.006,z-.09,.001)],.005)

def limbs(s):
    # Four contact sites. Narrow wrist, angled forearm and high haunch.
    loft([(.048,.339,.046,.045,.212*s),(.127,.294,.039,.039,.212*s),
          (.245,.254,.046,.053,.207*s),(.352,.201,.06,.065,.201*s),
          (.435,.151,.067,.067,.199*s),(.528,.154,.07,.073,.192*s),
          (.612,.179,.084,.091,.181*s),(.675,.187,.069,.069,.159*s),
          (.711,.18,.049,.042,.14*s)],1,.019)
    oval(s*.158,.175,-.192,.108,.153,.187,.029,tilt=.232)
    oval(s*.191,.219,-.101,.082,.114,.109,.028,tilt=.24)
    line(s,[(.187,.236,-.102,.081),(.177,.123,-.134,.089),(.178,.082,-.198,.068),
       (.193,.054,-.191,.053),(.208,.058,-.066,.046),(.206,.063,.012,.042)],.017)
    foot(s,False);foot(s,True)
    # Articulation of eight overlapping plates. Parallel ribs follow both edges.
    for j in range(8):
        f=j/7
        x=.211-.01*f;y=.129+.25*f;z=.294-.106*f+.008*sin(f*pi)
        a=.039+.023*f;b=.043+.026*f
        row=[]
        for h in np.linspace(-1.32,1.32,14):
            row.append((x+a*sin(h),y+.028*(1-cos(h)),z+b*cos(h)-.006,.0092))
        line(s,row,.0031)
        line(s,[(x0,y0+.009,z0+.001,r*.59) for x0,y0,z0,r in row],.0021,True)
    for d in sides:
        line(s,[(.215+.033*d,.103,.332,.006),(.208+.042*d,.25,.277,.008),
         (.198+.055*d,.39,.207,.008),(.186+.052*d,.47,.192,.003)],.0031)
    # Cloud-shaped scrolls around the elbow and hock.
    for x,y,z,scale in [(.249,.337,.096,.94),(.263,.088,-.213,.85)]:
        for j in range(3):
            yy=y-.034*j*scale;zz=z+.029*j*scale
            oval((x-.011*j)*s,yy,zz,.03,.039-j*.004,.041-j*.004,.012)
            curl((x+.024-.011*j)*s,yy,zz,.029-j*.004,s,1,.0057,False,s*pi/2,.006,1.3)
        for j in range(2):
            line(s,[(x-.007,y,z,.036),(x+.01,y+.035,z-.041*j,.028),
              (x,y+.079+.017*j,z-.048*j,.021),(x-.003,y+.144-.032*j,z-.011-.081*j,.002)],.005)
    # Scales along the outer surfaces of the elbow and knee.
    for z0,y0,ny,nx in [(.156,.62,7,5),(-.099,.285,4,4),(.202,.712,3,6)]:
        for j in range(ny):
            for h in range(nx-(j%2)):
                z=z0+(h-(nx-1-j%2)*.5)*.032
                y=y0-j*.019
                ornament(s,[(z+.016*u,y+.013*u*u) for u in np.linspace(-1,1,7)],.0053,-.0017,True)
    for j in range(8):
        for h in range(3-j%2):
            x=.1814+(h-1+.5*(j%2))*.037
            y=.637-j*.0185
            ornament(s,[(x+.0185*u,y+.013*u*u) for u in np.linspace(-1,1,9)],.0047,-.0011,True,2)
    for v in [-1,1]:
        line(s,[(.182+v*.051,.63,.24,.005),(.189+v*.06,.551,.203,.007),
           (.2+v*.05,.483,.202,.006),(.205+v*.04,.41,.205,.003)],.002)
    # The scroll climbs from the outer shoulder to a free pointed tongue.
    line(s,[(.186,.584,.277,.011),(.218,.604,.262,.013),(.248,.64,.206,.011),
      (.232,.637,.147,.011),(.21,.62,.092,.012),(.183,.624,.058,.011),
      (.163,.636,.015,.007),(.156,.668,-.021,.0018)],.0038)
    for j in range(2):
        ornament(s,[(.114+.136*u,.646+.044*(2*u-1)**2-.016*j)
                    for u in np.linspace(0,1,13)],.009 if not j else .004,0,bool(j))

def tail():
    curve([(0,.142,-.277,.067),(0,.091,-.401,.051),(0,.108,-.482,.046),
       (0,.156,-.507,.039),(0,.262,-.461,.033),(0,.32,-.442,.03),
       (0,.412,-.453,.036),(0,.463,-.457,.044)],.013)
    for s in sides:
        line(s,[(.032,.064,-.364,.006),(.03,.117,-.491,.006),
           (.027,.246,-.477,.005),(.025,.359,-.444,.004)],.002,True)
        for j in range(4):
            oval(.032*s,.489-.018*j,-.453+.022*(j-1.5),.027,.032,.028,.006)
            curl(s*.055,.489-.018*j,-.453+.022*(j-1.5),.019,s,.7,.005,axis=s*pi/2)
    # A fan of seven dark, fluted tongues leaves open sky between the tips.
    for d in range(-3,4):
        z=-.456-.014*d;y=.435+.003*d
        L=[.335,.285,.21,.164][abs(d)]
        def blade(t):
            return (.009*(d%2)+.018*sin(3*pi*t)*t,
              y+L*t,z-.034*d*t-.014*sin(t*3*pi+d*1.1))
        r=.033-abs(d)*.0045
        curve([(*blade(t),r*(1-.39*t-.18*t*t) if t<.99 else .002)
             for t in np.linspace(0,1,10)],.005,n=3)
        for v in sides:
            q=[]
            for t in np.linspace(.156,.934,10):
                x,k,b=blade(t)
                q.append((x+v*r*(.945-.392*t-.18*t*t),k,b-.005,.0034))
            path(q,.002,True)
    # Root feathers fan out to either side at the base.
    for s in sides:
        for d in (-1,1):
            line(s,[(.012,.449,-.464,.034),(.041,.477,-.476+d*.037,.029),
                    (.051,.524,-.48+d*.061,.024),(.049,.577,-.467+d*.093,.003)],.006)

def mane():
    # A circlet of overlapping upright, fluted curls. Height recedes at
    # the temples. The irregular tips are distinct from the leading horn.
    for s in sides:
        for i in range(5):
            y=.74+.008*i;z=.303-.033*i
            x=.15-.021*i
            h=[.256,.361,.472,.521,.357][i]
            def P(t):
                xx=x+.056*sin(t*pi*.74)+.017*sin(t*pi*4+i)+.026*t*t*cos(i*1.76)
                zz=z-.009-.048*t-.188*t*i/4+.018*cos(4.4*pi*t+i*1.698)
                yy=y+h*t
                r=(.0395-.00155*i)*(.99-.364*t)*(1-.305*t)-.0037*cos(4*pi*t)
                return xx*s,yy,zz,r if t<.98 else .001
            knot=[P(t) for t in np.linspace(0,1,17)]
            path(knot,.006)
            x0,y0,z0,r0=P(.06)
            oval(x0,y0,z0,.054,.065,.054,.009)
            curl(x0+.04*s,y0,z0,.0395,s,.6,.0085,axis=s*pi/2,elev=.008)
            for a in [-.68,.63]:
                path([(x+r*s*cos(a),Y,Z+r*sin(a),.0059) for x,Y,Z,r in knot[1:-1]],.002,True)
            path([(x+r*s,Y,Z,.0063) for x,Y,Z,r in knot[1:-1]],.003)
        for j in range(2):
            x=.074-.046*j
            y=.803+.052*j
            line(s,[(x,.764,.183,.067),(x+.023,y+.031,.103,.049),
              (x+.056,.963,.069-.04*j,.043),(x+.049,1.054,.093-.024*j,.037),
              (x+.055,1.127+.023*j,.048,.025),(x+.04,1.131+.032*j,.081,.002)],.009)
        # Hollow, pointed ears turn outward in front of the mane.
        line(s,[(.115,.887,.329,.056),(.149,.965,.326,.057),
          (.154,1.021,.325,.038),(.19,1.09,.34,.002)],.012)
        line(s,[(.135,.918,.368,.031),(.154,.957,.369,.034),
          (.154,1.018,.353,.021),(.17,1.063,.352,.002)],.01,True)
        line(s,[(.159,.916,.357,.009),(.178,.979,.337,.01),
          (.161,1.036,.349,.005)],.003)
        # Shorter pointed locks along the jaw.
        for j in range(6):
            y=.763+j*.029;z=.344+.014*j
            f=.008*j
            line(s,[(.102,y,z,.026),(.134,y+.012,z-.024,.019),
                (.166+f*.4,y+.018+f*.52,z-.041,.013),
                (.181+f*.43,y+.022+f*.83,z-.071,.0013)],.004)
    # A single forked antler rises inside a two-part socket.
    oval(0,1.074,.385,.042,.041,.044,.006)
    curve([(0,1.067,.381,.035),(0,1.123,.348,.033),
      (0,1.159,.287,.026),(0,1.202,.246,.018),(0,1.245,.231,.012),
      (0,1.265,.235,.005)],.005)
    curve([(0,1.12,.347,.023),(0,1.16,.359,.017),
      (0,1.194,.376,.012),(0,1.214,.366,.006)],.004)
    for s in sides:
        oval(s*.105,1.028,.375,.024,.022,.026,.004)
        oval(s*.118,1.041,.382,.013,.011,.012,.003)
        oval(.029*s,1.023,.437,.035,.036,.037,.009)
        line(s,[(.018,1.017,.469,.006),(.021,1.029,.456,.012),(.053,1.05,.417,.003)],.003)
    for i in range(10):
        a=i*pi/5;x=.032*cos(a);z=.376+.035*sin(a)
        oval(x,1.085,z,.013,.016,.012,.003)
        oval(x,1.103,z-.011,.011,.009,.012,.002)

def face():
    # Long cheek planes meet a square brow then narrow below the eyes.
    loft([(.685,.343,.063,.065),(.739,.349,.11,.114),(.81,.341,.135,.124),
      (.879,.348,.143,.124),(.954,.348,.147,.124),(1.019,.33,.127,.12),
      (1.065,.327,.09,.088),(1.087,.311,.044,.049),(1.09,.303,.021,.024)],1,.022,2.4)
    # Lower jaw, paired upper lip pads, nasal bridge and hollow nares.
    oval(0,.723,.392,.117,.059,.121,.016)
    oval(0,.836,.442,.066,.094,.076,.013,tilt=-.42)
    oval(0,.831,.511,.058,.054,.064,.014)
    for s in sides:
        oval(.066*s,.783,.468,.064,.054,.078,.015,turn=s*.31)
        oval(.048*s,.831,.525,.048,.038,.051,.013,turn=-.29*s)
        oval(.055*s,.825,.565,.025,.024,.059,.005,cut=True,turn=.21*s)
        line(s,[(.015,.814,.559,.007),(.03,.84,.566,.009),(.053,.851,.569,.008),
                (.081,.842,.559,.007),(.09,.816,.534,.003)],.003)
        oval(.097*s,.861,.404,.048,.058,.059,.016)
        # Deep eye cavity, cast iris, lid and the spirals of the eyebrow.
        oval(.071*s,.923,.464,.054,.052,.051,.01,True,turn=s*.226)
        oval(.072*s,.921,.442,.034,.036,.034,.004)
        oval(.073*s,.922,.471,.016,.017,.013,.002)
        oval(.073*s,.922,.485,.006,.006,.005,.001,True)
        line(s,[(.025,.912,.458,.005),(.04,.887,.456,.008),(.077,.874,.45,.006),
          (.107,.888,.432,.007),(.128,.921,.411,.002)],.004)
        line(s,[(.004,.989,.463,.022),(.046,.972,.47,.025),
          (.102,.965,.463,.023),(.131,.976,.448,.019),(.185,1.019,.406,.002)],.006)
        for j in range(3):
            x=s*(.038+.032*j)
            oval(x,.969-j*.002,.484-.003*j,.019,.021,.022,.004)
            curl(x,.969-j*.002,.504-.003*j,.0175,s,1.3,.0059,True,axis=.08*s,elev=-.006)
        # Two flaring cheek curls, lips and the slight downward turn.
        line(s,[(.021,.831,.539,.013),(.095,.819,.52,.015),(.128,.793,.482,.021),
                (.132,.756,.437,.012),(.117,.733,.424,.004)],.006)
        line(s,[(0,.749,.548,.007),(.051,.743,.54,.01),(.096,.727,.5,.012),
              (.123,.737,.458,.007),(.116,.77,.435,.0018)],.003)
        line(s,[(0,.738,.52,.006),(.041,.73,.516,.008),
          (.086,.716,.486,.006),(.109,.728,.454,.003)],.003,True)
        oval(s*.077,.694,.472,.032,.041,.041,.007)
        curl(.077*s,.692,.504,.029,s,.08,.0073,False,axis=s*.24,elev=.012)
        curl(.077*s,.692,.501,.021,s,.08,.0057,True,axis=s*.24,elev=.007)
        for j in range(3):
            line(s,[(.008+.018*j,.711,.491,.017),(.012+.016*j,.672,.481,.014),
                (.019+.014*j,.606+.014*j,.448,.0048)],.004)
    curve([(0,.657,.467,.022),(0,.623,.466,.019),(0,.601,.439,.013),
        (0,.604,.392,.009),(0,.61,.351,.008)],.005)
    oval(0,.991,.457,.031,.028,.034,.007)
    # The whiskers have clear space behind the loop, separate from the neck.
    for s in sides:
        line(s,[(.102,.785,.496,.012),(.143,.784,.474,.009),
          (.174,.784,.417,.008),(.201,.763,.346,.008),(.211,.731,.324,.008),
          (.215,.688,.296,.008),(.219,.716,.234,.008),(.207,.713,.162,.007),
          (.178,.733,.101,.007),(.147,.755,.064,.008),(.152,.782,.036,.005),(.148,.816,.024,.0012)],.0029)
        for j in range(2):
            line(s,[(.086,.754,.483,.008),(.108,.786,.466,.007),
                  (.114+j*.007,.811,.434,.004),(.129+.002*j,.807+.019*j,.41,.0015)],.0024)
def draw(_):
    trunk()
    for s in sides:limbs(s)
    tail()
    face()
    mane()
if __name__=='__main__':
    R=int(sys.argv[1]) if len(sys.argv)>1 else 296
    c.configure(R,[-.396,-.046,-.69],[.396,1.308,.692])
    mesh=extract(draw,0)
    assert mesh.GetBounds()[3]<1.316
    pack([bake(mesh,n) for n in [18492,110490]],'xiezhi')
