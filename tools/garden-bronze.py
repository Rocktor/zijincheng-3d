"""Original studies of the garden bronzes, metres in XYZ (up Y, nose +Z).
Run python tools/garden-bronze.py. Requires NumPy, scipy and VTK.
Two readings of the actual kneeling elephant in the Palace Museum's
panorama, east 3323 and west 3324, and the side view from Zhou Qian,
Guangming Daily, 2019-03-16. Overall sizes 1.60 x .80 x 1.10 m. The
small curvatures and the hidden side of the cloth are interpretations.
No third-party model or texture data used.
"""
import carving as c
from carving import oval, path, extract, bake, pack, bounds, blend
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import PchipInterpolator
from math import sin, cos, sqrt, pi
import sys

# Loft a sequence of elliptical sections. k is the radius of the blend
# between adjoining masses. Each row is level, centre, half-breadth,
# half-depth, and optional off-centre displacement.
def loft(rows,axis=1,k=.013,power=2.,cut=False):
    data=np.asarray(rows,dtype='f').T
    a,b,d,e=data[:4]
    m=data[4] if len(data)>4 else 0*d
    near=np.array([(m-d).min(),a.min(),(b-e).min()])
    far=np.array([(m+d).max(),a.max(),(b+e).max()])
    if axis==2:near=near[[0,2,1]];far=far[[0,2,1]]
    delta=k*1.24+c.step*4
    X,Y,Z,f=bounds(near-delta,far+delta)
    if axis==2:Y,Z=Z,Y
    b,d,e,m=PchipInterpolator(a,np.array([b,d,e,m]),axis=1)(np.clip(Y,a.min(),a.max())).astype('f')
    v=((np.abs((X-m)/d)**power+np.abs((Z-b)/e)**power)**(1/power)-1)*np.minimum(d,e)
    blend(f,np.maximum(v,np.maximum(a.min()-Y,Y-a.max())),k,cut)

def curve(pts,k=.005,cut=False,n=4):
    u=np.arange(len(pts))
    path(PchipInterpolator(u,pts)(np.linspace(0,len(pts)-1,n*(len(pts)-1)+1)),k,cut)

# Place the surface trim on the existing bronze casting. Solve the
# intersection in a coordinate plane instead of assuming a round cheek.
def surface(axis,p,d=1):
    p=np.array(p)
    coord=((p-c.lo)*c.resolution)
    points=np.repeat(coord[:,None],int(c.size[axis]),1)
    points[axis,:]=np.arange(int(c.size[axis]))
    heights=map_coordinates(c.field,points[::-1],order=1,mode='constant',cval=.2)
    idx=np.flatnonzero(heights<=0)
    if not len(idx):return None
    j=idx[-1] if d==1 else idx[0]
    f=heights[j]/(heights[j]-heights[j+d]+1e-10)
    p[axis]=c.lo[axis]+(j+f*d)*c.step
    return p

def shoe(t,back=False):
    # Forefeet point forwards and the rear pair point behind the haunch.
    # The ankles flatten into the plinth. The breaks between toenails are
    # cut into the skin, with a small projecting rim above each nail.
    s=-1 if back else 1
    x=(.216 if back else .221)*t
    z0=-.529 if back else .273
    def a(z):return z0+s*z
    rows=[[a(q),y,A,B,x] for q,y,A,B in [
      (-.259,.187,.059,.083),(-.193,.148,.109,.13),(-.152,.106,.116,.115),
      (-.077,.082,.108,.091),(.016,.079,.104,.089),(.101,.077,.105,.085),
      (.166,.078,.112,.086),(.207,.078,.118,.092),(.238,.078,.12,.092),(.249,.079,.107,.084)]]
    loft(sorted(rows),axis=2,k=.033,power=2.47)
    for z,r,cut in ((.157,.012,False),(.139,.006,True),(.183,.004,True)):
        hand=[]
        for j in range(19):
            t0=pi*j/18
            hand.append((x+.105*cos(t0),.069+.092*sin(t0),a(z+.016*sin(t0)),r))
        path(hand,.003,cut)
    for j in range(5):
        ang=pi*(.11+.195*j)
        X=x+.091*cos(ang);Y=.069+.064*sin(ang)
        oval(X,Y,a(.239),.032,.029,.026,.003)
        line=[(X+.024*cos(pi*i/11),Y+.025*sin(pi*i/11),a(.254),.0049) for i in range(12)]
        path(line,.002,True)
        if j<4:
            b=ang+.305
            curve([(x+u*cos(b),.055+u*.799*sin(b),a(jz),r) for u,jz,r in [(.056,.252,.005),(.103,.247,.006),(.124,.219,.006),(.119,.187,.002)]],.002,True)

def kneeling(_):
    # The continuous rise from the haunch to the withers is visible
    # behind the curved lower edge of the saddlecloth.
    loft([(-.707,.224,.069,.063),(-.667,.229,.182,.121),(-.579,.246,.289,.18),
          (-.47,.285,.332,.231),(-.34,.322,.344,.268),(-.201,.362,.34,.29),
          (-.094,.41,.334,.31),(.034,.477,.325,.319),(.129,.528,.32,.285),
          (.194,.577,.283,.227),(.286,.574,.218,.193),(.348,.566,.111,.126),
          (.362,.571,.051,.071)],axis=2,k=.021,power=2.14)
    for v in [-1,1]:
        oval(.195*v,.22,-.487,.178,.196,.227,.052,tilt=.51)
        shoe(v,True)
        # A strong shoulder taper and a crease along the inside of the
        # foreknee. The front hoop travels *around* this muscle.
        loft([(.006,.152,.072,.054,.225*v),(.034,.144,.106,.081,.227*v),
              (.12,.129,.105,.097,.235*v),(.22,.108,.104,.109,.241*v),
              (.355,.102,.123,.132,.252*v),(.483,.109,.142,.15,.248*v),
              (.571,.115,.139,.143,.239*v),(.644,.13,.112,.095,.221*v),
              (.698,.139,.064,.039,.204*v)],k=.041,power=2.21)
        shoe(v)
        curve([(.353*v,.271,.072,.002),(.342*v,.197,.111,.004),(.338*v,.128,.153,.006),
               (.332*v,.102,.198,.004),(.331*v,.091,.285,.003)],.002,True)
        curve([(.31*v,.148,-.716,.004),(.323*v,.134,-.632,.006),(.327*v,.115,-.513,.006),
               (.32*v,.113,-.394,.002)],.002,True)
    # Crane forward with a gently rounded, close-cropped forehead.
    oval(0,.69,.201,.271,.224,.187,.05,tilt=-.271)
    loft([(.538,.388,.064,.054),(.577,.41,.159,.127),(.67,.417,.203,.17),
          (.756,.399,.231,.223),(.855,.383,.239,.227),(.954,.361,.228,.215),
          (1.029,.339,.19,.184),(1.081,.31,.119,.126),(1.097,.309,.029,.056)],k=.041,power=2.17)
    curve([(0,.616,.335,.068),(0,.548,.377,.045),(0,.524,.404,.033),
           (0,.493,.439,.011)],.018)
    # Hollow curl of the trunk. The radially recessed opening faces
    # downward at the tip. The teeth on either side turn outwards.
    loft([(.157,.521,.031,.032),(.185,.524,.051,.044),(.267,.524,.055,.047),
          (.37,.52,.059,.053),(.459,.519,.069,.062),(.567,.521,.092,.083),
          (.651,.504,.119,.103),(.713,.469,.148,.131),(.757,.445,.124,.111)],k=.026)
    curve([(0,.308,.522,.052),(0,.221,.518,.046),(0,.18,.504,.04),(0,.169,.468,.034),
           (0,.183,.438,.031),(0,.222,.411,.03),(0,.233,.396,.029),(0,.221,.368,.028)],.008)
    for v in [-1,1]:
        oval(.012*v,.212,.35,.007,.011,.018,.002,True)
        curve([(.114*v,.671,.491,.071),(.124*v,.589,.521,.056),(.13*v,.501,.534,.045),
               (.136*v,.423,.559,.032),(.142*v,.346,.593,.027),
               (.155*v,.27,.656,.021),(.177*v,.227,.725,.014),(.199*v,.201,.789,.0029)],.007)
        oval(.128*v,.551,.53,.055,.011,.052,.004)
        # Ear with a folded rim, flared lower lobe and hollow inner shell.
        loft([(.808,.229,.031,.024,.211*v),(.838,.238,.067,.112,.201*v),
              (.891,.267,.098,.14,.201*v),(.953,.287,.089,.126,.194*v),
              (1.014,.318,.072,.103,.187*v),(1.047,.321,.047,.081,.182*v),
              (1.059,.315,.024,.027,.173*v)],k=.017)
        oval(.315*v,.894,.265,.081,.128,.107,.009,True,tilt=.193)
        curve([(.216*v,.825,.122,.006),(.269*v,.854,.185,.018),(.296*v,.943,.226,.019),
               (.265*v,1.021,.282,.019),(.229*v,1.047,.349,.017),(.203*v,1.015,.409,.009)],.008)
        for j in range(4):
            z=.194+j*.043
            curve([(.251*v,.849,z,.003),(.234*v,.887,z+.014,.0037),(.25*v,.939,z+.008,.0021)],.002,True)
    decorations()

def decorations():
    # Project on the sculpt before any added mouldings, so the second
    # raised strip does not climb onto the neighbouring line of studs.
    blank=c.field.copy()
    def project(axis,side,p):
        coord=(np.array(p)-c.lo)*c.resolution
        points=np.repeat(coord[:,None],int(c.size[axis]),1)
        points[axis,:]=np.arange(int(c.size[axis]))
        f=map_coordinates(blank,points[::-1],order=1,mode='constant',cval=.3)
        interior=np.flatnonzero(f<0)
        if len(interior)==0:return None
        j=interior[0 if side<0 else -1]
        coord[axis]=j+side*f[j]/(f[j]-f[j+side]+1e-12)
        return c.lo+c.step*coord
    def bead(p,r,k=.0026):
        if p is not None:oval(*p,r,r,r,k)
    def marked(pos,pts,R=.007,k=.0025,cut=False,depth=.0):
        arr=[]
        for row in pts:
            p=pos(*row[:2])
            if p is None:continue
            arr.append([*p,R if len(row)<3 else row[2]])
        if len(arr)>1:curve(arr,k,cut,3)
    # Saddle is a single blanket over the rounded spine, with shaped
    # borders fitted to the haunches and clear of the folded rear legs.
    for i in range(2):
        s=1-2*i
        def side(z,y):
            p=project(0,s,[0,y,z])
            return p
        def panel(u,v):
            z=-.451+.418*u+.014*v-.012*sin(v*2.9)
            y=.157+.034*u+.047*u*u+(.325+.149*u)*v
            p=side(z,y)
            if p is not None:p[0]+=s*(.003+.003*sin(pi*u))
            return p
        for j in range(42):
            u=j/41
            marked(panel,[(u,v/20) for v in range(21)],.0108,.0057)
        def edge(u,v,k):
            p=panel(u,v)
            if p is not None:p[0]+=s*k
            return p
        rim=lambda u,v:edge(u,v,.0124)
        moat=lambda u,v:edge(u,v,.0112)
        for u in (0,1):
            for a,r in ((u,.0084),(u*.813+.094,.0061)):
                marked(rim,[(a,v/21) for v in range(22)],r)
            marked(moat,[(u*.769+.115,v/24) for v in range(25)],.0041,.002,True)
            for j in range(10):
                p=panel(.902*u+.049,(j+.407)/10)
                if p is None:continue
                p[0]+=s*.014
                bead(p,.0103)
        for t in (.006,.075):
            marked(rim,[(u/22,t) for u in range(23)],.0089 if t<.03 else .0051)
        marked(moat,[(u/24,.098) for u in range(25)],.0038,.0018,True)
        for j in range(13):
            u=j/12
            a=rim(u,0)
            if a is None:continue
            R=.083+.019*sin(u*3.42)
            f=[(a[0]+s*t*.015,a[1]-R*t,a[2]-.029*t+.009*sin(pi*t),.009+.008*t) for t in (0,.33,.71,1)]
            curve(f,.0025)
            path([[x+s*.016,y,z,r*.27] for x,y,z,r in f[1:]],.002,True)
            bead([a[0]+s*.014,a[1]+.009,a[2]],.0087)
            bead([a[0]+s*.017,a[1]-.029,a[2]-.005],.0107)
        def emboss(u,v):
            p=panel(u,v)
            if p is not None:p[0]+=s*.015
            return p
        def row(pts,r=.009,cut=False):
            marked(emboss,pts,r,.002,cut)
        # Cloud dragon, front claw, wind-blown mane and jaws. Use the
        # reflected position on the other side of the same caparison.
        row([(.276,.276,.005),(.362,.171,.009),(.629,.163,.015),(.707,.238,.019),
             (.537,.303,.018),(.311,.381,.018),(.261,.505,.019),(.533,.575,.019),
             (.715,.675,.021),(.603,.751,.019),(.482,.694,.021)])
        row([(.246,.255,.003),(.394,.122),(.539,.131)])
        row([(.628,.489,.003),(.679,.533,.013),(.821,.44),(.829,.352,.004)])
        row([(.436,.337),(.302,.242),(.171,.299)])
        row([(.251,.548),(.194,.611),(.191,.702)],.011)
        for k in range(4):
            row([(.827,.452),(.876,.428),(.866-.027*k,.38-.02*k,.003)],.005)
            row([(.199,.693),(.169+.024*k,.748),(.13+.023*k,.777,.002)],.005)
            row([(.5,.687),(.409-k*.029,.77+k*.019),(.34-.061*k,.762+k*.043,.002)],.006)
        row([(.505,.695,.026),(.425,.657,.023),(.357,.652,.016)])
        row([(.36,.652),(.318,.626),(.311,.577,.002)],.006)
        for x,y in [(.793,.198),(.183,.422),(.795,.831),(.567,.456),(.426,.877)]:
            row([(x+.075*t*cos(7*t),y+.061*t*sin(7*t),.004+.004*t) for t in np.linspace(.1,1,12)],.007)
        # High points catch a lighter edge. The dorsal crest follows the
        # spine, then disappears under the curl behind the jaw.
        ridge=lambda u,v:edge(u,v,.029)
        for u,v in [(.603,.207),(.456,.335),(.305,.435),(.432,.555),(.617,.67)]:
            for k in range(3):
                a=u+.024*k
                marked(ridge,[(a-.006,v-.026,.002),(a+.006,v,.004),(a-.007,v+.025,.002)],.0041)
        marked(ridge,[(.33,.616,.006),(.373,.624,.009),(.411,.621,.005)],.005)
        for k in range(3):
            marked(ridge,[(.476,.711),(.435-.029*k,.78+.023*k),(.368-.054*k,.787+.043*k,.003)],.0069)
        p=edge(.422,.686,.036)
        bead(p,.0097)
        p=edge(.367,.653,.032)
        bead(p,.0074)
        # A brow band passes in front of the ear and below the cheek.
        def cheek(z,y):return side(z,y)
        for line in (
          [(.241,.817),(.329,.829),(.391,.859),(.49,.911),(.528,.946)],
          [(.286,.812),(.336,.771),(.395,.699),(.407,.661)],
          [(.4,.657),(.493,.693),(.558,.714),(.591,.731)],
          [(.044,.749),(.109,.681),(.215,.548),(.289,.482),(.35,.468)]):
            marked(cheek,line,.015,.0046)
            for t in [-.013,.013]:
                marked(cheek,[(z,y+t) for z,y in line],.005,.0021)
            for j in range(len(line)-1):
                z,y=line[j];Z,Y=line[j+1]
                for k in (0,.5):
                    a=cheek(z+(Z-z)*k,y+(Y-y)*k)
                    if a is not None:
                        a[0]+=s*.016;bead(a,.0091)
        # Recess eye first, add the rounded bead and two lids. Radiating
        # creases are recesses in the metal rather than black decals.
        eye=cheek(.484,.794)
        oval(*eye,.032,.028,.039,.009,True)
        eye[0]-=s*.007
        oval(*eye,.025,.019,.024,.004)
        for j in [-1,1]:
            marked(cheek,[(.487+.039*cos(a),.795+j*.018*sin(a)+.006*cos(a),.0065 if j==-1 else .009)
                          for a in np.linspace(.084,3.152,9)],.0075,.0043)
        for j in range(4):
            marked(cheek,[(.445,.794+j*.003),(.411,.78+.008*j),(.389,.768+.012*j,.001)],.004,.002,True)
        marked(cheek,[(.447,.826,.004),(.467,.84,.011),(.516,.818,.009),(.525,.81,.003)])
        # Chest fittings with a suspended round bell and a central tongue.
        x=.259*s
        curve([(x,.573,.202,.024),(x,.529,.246,.023),(x,.478,.269,.018),
               (x,.427,.283,.014)],.006)
        oval(x,.401,.278,.05,.056,.039,.008)
        oval(x,.367,.281,.061,.017,.043,.007)
        oval(x,.351,.28,.017,.029,.021,.004)
        path([(x,.414,.319,.0037),(x,.367,.322,.006)],.002,True)
    def front(x,y):return project(2,1,[x,y,0])
    def sky(x,z):return project(1,1,[x,0,z])
    for k in (0,1):
        pts=[(x,.738-.036*x*x*25 if not k else .992-.072*x*x*35) for x in np.linspace(-.129,.129,19)]
        marked(front,pts,.0137,.0042)
        for a in pts[2:-1:3]:
            p=front(*a)
            if p is not None:
                p[2]+=.014
                bead(p,.0073)
    for j in range(12):
        y=.283+.03*j
        r=.042+.004*j
        marked(front,[(-r,y+.009,.001),(-.54*r,y+.002),(.002,y),(.57*r,y+.001),(r,y+.007,.001)],
               .0036,.002,True)
    for z in (-.432,-.031,.039):
        marked(sky,[(x,z+.018*x*x*9) for x in np.linspace(-.306,.306,21)],.011,.003)
        for x in np.linspace(-.291,.291,13):
            p=sky(x,z+.018*x*x*9)
            if p is not None:
                p[1]+=.01;bead(p,.0082)

if __name__=='__main__':
    R=int(sys.argv[1]) if len(sys.argv)>1 else 216
    c.configure(R,[-.476,-.076,-.858],[.476,1.188,.879])
    shape=extract(kneeling,0)
    print('surface',shape.GetNumberOfCells(),flush=True)
    pack([bake(shape,n) for n in [18248,105780]],'chengguang')
