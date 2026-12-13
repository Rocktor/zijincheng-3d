"""Original digital carving for the Duanhong bridge finials.

The Palace Museum photograph, labelled 断虹桥望柱石雕狮子, informed the
seated animal, chipped lip, round toes, carved collar and bands of hair.
The second pose is interpreted from the description of the fourth east
post. No image data or third-party meshes are needed to regenerate this.

python -m pip install numpy scipy vtk
python tools/bridge-lions.py
Coordinates are in units of standing height, front +z, up +y. The scalar
field is cut locally, fitted by Flying Edges, simplified and quantised.
"""
import sys,time
from math import sin,cos,pi,sqrt
from carving import configure,oval,path,curl,extract,bake,pack
configure(int(sys.argv[1]) if len(sys.argv)>1 else 254,[-.507,-.069,-.502],[.507,1.096,.642])

def chest(special):
    # Overhanging chest, narrow flanks, sitting backs of thighs.
    oval(0,.335,-.061,.203,.244,.246,.047)
    oval(0,.454,.043,.236,.184,.215,.056,tilt=.169)
    oval(0,.562,.061,.203,.178,.186,.038)
    oval(0,.219,-.146,.187,.181,.211,.04)
    for t in [-1,1]:
        oval(t*.196,.206,-.145,.111,.195,.146,.028,tilt=-.337)
        oval(t*.208,.197,-.063,.098,.141,.118,.021,tilt=.359)
        path([(t*.244,.179,-.136,.067),(t*.235,.081,-.195,.071),(t*.236,.051,-.091,.054)],.017)
        oval(t*.24,.044,-.058,.067,.048,.114,.012)
        oval(t*.194,.425,.049,.107,.142,.126,.033)
        if special and t<0:
            # One elbow goes up behind the head, the opposite paw folds in.
            path([(-.206,.397,.078,.072),(-.28,.363,.088,.065),(-.346,.442,.049,.058),(-.319,.564,.065,.052),(-.292,.652,.068,.048)],.017)
            oval(-.255,.697,.069,.062,.084,.061,.013,tilt=-.417)
            for j in [-1,0,1]:
                path([(-.293,.683,.062+.029*j,.024),(-.268,.741,.071+.028*j,.023),(-.242,.76,.07+.034*j,.011)],.006)
        elif special:
            path([(.21,.429,.061,.081),(.242,.316,.114,.067),(.174,.238,.184,.063),(.073,.184,.201,.051),(.006,.155,.201,.054)],.021)
            for j in [-1,0,1]:
                path([(.04,.155,.167+.039*j,.028),(-.019,.146,.186+.041*j,.019),(-.043,.136,.186+.04*j,.009)],.004)
            # Small carved bird in the lap, as described in the contemporary guide.
            oval(.012,.092,.182,.11,.063,.067,.017,turn=.335)
            oval(-.078,.12,.227,.049,.042,.041,.007)
            path([(-.096,.123,.239,.02),(-.158,.1,.25,.006)],.002)
            for j in range(3):
                path([(.012,.092,.197+.019*j,.023),(.131,.122+.019*j,.166+.015*j,.017),(.183,.124+.029*j,.129,.004)],.005)
        else:
            pad=.095 if t==1 else 0
            path([(t*.205,.399,.105,.093),(t*.215,.31,.123,.087),(t*.212,.24,.148,.071),
                  (t*.218,.149+pad*.437,.176,.061),(t*.217,.071+pad,.196,.061)],.018)
            oval(t*.211,.057+pad,.215,.082,.059,.081,.009)
            for j in [-1.5,-.5,.5,1.5]:
                X=t*(.214+.038*j);Z=.26-j*j*.008
                path([(X,.079+pad,Z-.024,.028),(X,.049+pad,Z+.019,.025),(X,.021+pad,Z+.016,.022)],.006)
                path([(X,.046+pad,Z+.031,.012),(X,.022+pad,Z+.046,.007)],.004)
            for j in [-1,0,1]:
                X=t*(.214+.038*j);Z=.26-j*j*.008
                path([(X,.052+pad,Z+.04,.0045),(X,.087+pad,Z,.0045),(X,.093+pad,Z-.019,.0025)],.001,True)
        for j in [-1,0,1]:
            oval(t*(.24+.034*j),.037,-.003,.022,.034,.059,.004)
        # Hip spiral and incised hairs above the hock.
        curl(.291*t,.227,-.129,.083,t,.19,.012,False,pi*t/2,.019)
        for j in range(3):
            path([(t*(.304-j*.003),.234,-.17+.011*j,.004),(t*(.295-j*.003),.19,-.112+.012*j,.004),(t*.287,.14,-.058+j*.011,.003)],.001,True)
        for j in range(2):
            path([(t*.25,.506,.088+j*.023,.018),(t*.282,.474-.013*j,.064+j*.023,.019),(t*.293,.433-j*.02,.052+j*.018,.009),(t*.286,.401-j*.027,.061+j*.017,.002)],.006)
    path([(0,.266,-.289,.052),(.066,.25,-.353,.051),(.06,.168,-.368,.042),(-.027,.112,-.354,.046),(-.126,.134,-.319,.043)],.011)
    for j in [-1,0,1]:
        path([(-.081,.13,-.311+j*.023,.024),(-.172,.175+j*.026,-.33,.026),(-.203,.236+j*.021,-.292,.016),(-.193,.26+j*.022,-.27,.006)],.004)

def torque():
    # Broad chased collar, not a strand of beads.
    for h,w in [(-.023,.014),(.023,.014),(0,.02)]:
        points=[]
        for j in range(73):
            a=j*pi/36
            points.append((.229*sin(a),.556-.069*cos(a)+h,.048+.222*cos(a),w))
        path(points,.004)
    for t in [-1,1]:
        for i in range(1,7):
            a=.278*i
            X=t*.248*sin(a);Y=.557-.069*cos(a);Z=.048+.24*cos(a)
            for j in range(5):
                b=j*pi*.4
                D=.011*cos(b)
                oval(X+D*cos(a),Y+.012*sin(b),Z-t*D*sin(a),.006,.007,.007,.002)
    ring=[(.023*cos(pi*j/13),.479+.023*sin(pi*j/13),.291,.007) for j in range(27)]
    path(ring,.002)
    oval(0,.445,.29,.022,.034,.026,.006)
    oval(0,.409,.283,.051,.046,.048,.006)
    path([(-.031,.416,.317,.006),(0,.413,.329,.004),(.031,.416,.317,.006)],.001,True)
    path([(0,.413,.33,.004),(0,.39,.318,.004),(0,.371,.302,.005)],.001,True)

def face(special):
    # Swept jaw, rounded skull, raised muzzle and inset sockets. Small
    # changes in the relief plane survive the low-angle daylight.
    oval(0,.754,.083,.216,.226,.218,.043)
    oval(0,.851,.101,.184,.124,.171,.038)
    oval(0,.672,.163,.175,.102,.155,.024)
    oval(0,.651,.219,.135,.067,.132,.019,tilt=.191)
    oval(0,.744,.226,.166,.107,.131,.015)
    oval(0,.789,.276,.082,.088,.066,.022,tilt=-.442)
    for s in [-1,1]:
        oval(.135*s,.73,.211,.07,.088,.083,.014)
        oval(.076*s,.749,.299,.083,.05,.061,.016,tilt=-.165,turn=s*.319)
        oval(.077*s,.842,.263,.068,.049,.061,.009,True,turn=s*.443)
        # The treatment of the eye is that of a relief carved from one
        # block. Shade is produced by the incised eyelid, never black paint.
        oval(.074*s,.837,.253,.034,.029,.028,.006)
        oval(.078*s,.838,.274,.013,.015,.012,.002)
        path([(.038*s,.831,.281,.006),(.047*s,.854,.277,.008),(.073*s,.864,.265,.009),(.098*s,.855,.259,.007),(.115*s,.831,.25,.006)],.003)
        path([(.03*s,.824,.275,.014),(.056*s,.812,.286,.011),(.092*s,.81,.274,.01),(.116*s,.819,.25,.007),(.13*s,.841,.246,.011)],.004)
        path([(.016*s,.879,.253,.015),(.052*s,.882,.271,.021),(.089*s,.895,.251,.026),(.129*s,.903,.23,.021),(.145*s,.914,.202,.011)],.009)
        curl(.126*s,.891,.241,.023,s,-1.33,.007,False,.539*s,.015)
        # Paired nostrils and a wavy snout above an open mouth.
        oval(.033*s,.797,.346,.037,.029,.027,.013)
        oval(.042*s,.797,.367,.014,.011,.014,.004,True,tilt=-.31)
        path([(.005*s,.746,.358,.008),(.044*s,.738,.363,.009),(.088*s,.731,.357,.011),(.128*s,.738,.333,.01),(.163*s,.74,.294,.006)],.005)
        path([(.01*s,.685,.348,.013),(.035*s,.679,.338,.012),(.081*s,.679,.323,.016),(.117*s,.687,.299,.014),(.155*s,.707,.261,.012)],.006)
        # Small flattened ears, side ridges and a turned inner shell.
        oval(.181*s,.876,.067,.052,.057,.052,.011,tilt=.71)
        oval(.209*s,.887,.094,.023,.031,.035,.005,True)
        path([(.162*s,.923,.078,.009),(.189*s,.926,.088,.011),(.211*s,.905,.096,.008),(.222*s,.879,.101,.01),(.219*s,.849,.084,.006)],.003)
        # Folds at the mouth and temple.
        for i in range(3):
            path([(.061*s,.768-i*.009,.354,.004),(.107*s,.766-i*.009,.347,.005),(.142*s,.767-i*.011,.321,.004),(.163*s,.77-i*.009,.286,.003)],.003)
    oval(0,.792,.353,.029,.021,.028,.004)
    # Undercut opening, lower row of small teeth and the upper canines.
    path([(-.14,.707,.278,.018),(-.108,.702,.308,.027),(-.04,.704,.337,.026),(0,.706,.348,.027),(.05,.702,.336,.025),(.11,.702,.31,.027),(.144,.71,.289,.016)],.006,True)
    oval(0,.704,.347,.154,.022,.062,.005,True)
    oval(0,.703,.301,.121,.021,.045,.007,True)
    for i in range(8):
        t=(i-3.5)*.019
        z=.336-t*t*2.995
        oval(t,.681,z,.0087,.011,.012,.002)
    for t in [-1,1]:
        path([(.092*t,.727,.329,.012),(.093*t,.709,.33,.011),(.087*t,.695,.325,.003)],.002)
        for j in range(3):
            path([(.019*t,.662-j*.008,.347,.0036),(.074*t,.656-j*.008,.328,.003),(.101*t,.664-j*.007,.311,.003)],.001,True)
    path([(-.061,.691,.296,.012),(-.025,.695,.322,.012),(.008,.692,.315,.012),(.055,.694,.295,.012)],.003)
    # Chisel a row of tumbling forehead curls. Behind them are three
    # registers of broad, wavy locks with incised edges.
    for i in range(9):
        a=(i-4)*.308
        X=.163*sin(a);Z=.078+.142*cos(a)
        Y=.911+.014*sin(a*6)
        oval(X,Y,Z,.042,.037,.038,.021)
        curl(X+.018*sin(a),Y+.021,Z+.023*cos(a),.021,1,.446*i,.0067,False,a,.006)
    for x,z,r in [(-.089,.111,.044),(-.025,.172,.043),(.052,.105,.044),(.019,.018,.062),(-.055,.053,.047),(.109,.075,.035),(.122,.015,.032)]:
        Y=.78+sqrt(max(.192**2-x*x-(z-.08)**2,.002))
        oval(x,Y-.004,z,r,.028,r,.018)
        pts=[]
        for j in range(18):
            a=j*.48;R=r*(.788-j*.036)
            pts.append((x+cos(a)*R,Y+.012+.0009*j,z+sin(a)*R,.007))
        path(pts,.003)
    for t in [-1,1]:
        for i in range(4):
            Y=.821-i*.069
            line=[(.152,Y,.204,.021),(.188,Y+.008,.161,.029),(.205,Y+.002,.103,.03),(.215,Y-.017,.058,.035),(.192,Y-.005,.01,.033),(.18,Y+.016,-.017,.023),(.164,Y+.031,-.036,.008)]
            q=[(t*x,y+.017*cos(i+z*12),z,r) for x,y,z,r in line]
            path(q,.016)
            for j in [-1,0,1]:
                path([(x+t*r*.951,y+.012*j,z+.111*r,.0056) for x,y,z,r in q[:-1]],.004)
        for j in range(5):
            a=1.965+j*.269
            for i in range(4):
                Y=.842-i*.081
                R=.192+.017*sin(i*1.47)
                X=t*R*sin(a);Z=.069+R*cos(a)
                oval(X,Y,Z,.048,.057,.046,.014)
                curl(X+t*.038*sin(a),Y,Z+.038*cos(a),.036,t,i,.0076,False,t*a,.011)
    # The carver cut a shallow cleft over the nose.
    path([(0,.801,.381,.003),(0,.813,.356,.004),(0,.855,.321,.003)],.001,True)
def figure(pose):
    chest(pose);torque();face(pose)

if __name__=='__main__':
    begin=time.time();mid=[];near=[]
    for k in range(2):
        lion=extract(figure,k)
        for target,dst in [(3880,mid),(17520,mid),(60800,near)]:
            dst.append(bake(lion,target))
        print('elapsed',round(time.time()-begin,1),flush=True)
    pack(mid,'duanhong-detail')
    pack(near,'duanhong-close')
