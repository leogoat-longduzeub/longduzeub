# Les petits objets des jeux, sans fond : python petits.py LISTE taille qualité [noms]   (LISTE : fugitif, course, autos, tanks, themes, rafale, passe, contours, fonds, jeux, potions, reactions)
#   -> out/<style>/petits/<liste>/<nom>.png ; le style se choisit comme dans styles.py (STYLE=verre). Puis ranger.sh met tout à sa place.
import sys
ARGS=sys.argv[:]
import styles as Q
from styles import *
ST_=Q.ST_
if ARGS[1:2]!=['photos']:Q.TR=.75
import studio as A, personnages as P
from mathutils import Euler
box,cyl,sph,tor,ext,tube,lathe,txt,group,rnd=A.box,A.cyl,A.sph,A.tor,A.ext,A.tube,A.lathe,A.txt,A.group,A.rnd
ORR,ARG,IVO,NOI=(lambda:A.BR()),(lambda:A.ST()),(lambda:mat('#f3ece0')),(lambda:mat('#1b1c22'))
def L(h,r=.28):
    if ST_!='laque':return mat(h,r)
    m=base_mat(ton(h,1.12,.95),r,0,1);noeuds(m)[1].inputs['Coat Roughness'].default_value=.03;return m   # laque vive, lisible en petit
def lum(h,e=2):return base_mat(h,.4,0,0,e)
R_,B_,V_,J_,O_,C_,P_='#c8242f','#1f5fc4','#1f8a4c','#e0a21a','#d9541e','#0f9c98','#8a2fb0'
def etoile(r,l,m,d=.2,q=.46,b=.05):ext([((r if k%2==0 else r*q)*sin(pi*k/5),(r if k%2==0 else r*q)*cos(pi*k/5)) for k in range(10)],d,l,m,b)
def fin(rx=8,rz=-24,ry=0,k=1):group((R(rx),R(ry),R(rz)),(0,0,0),k)
def rond2(l,h,r):return rnd([(-l/2,-h/2),(l/2,-h/2),(l/2,h/2),(-l/2,h/2)],r)
def ovale(a,b,n=48):return [(a*cos(2*pi*k/n),b*sin(2*pi*k/n)) for k in range(n)]
def eclair(m,k=1,l=(0,0,0),d=.4):ext(rnd([(.35*k,1.35*k),(-.78*k,-.12*k),(-.08*k,-.12*k),(-.38*k,-1.35*k),(.8*k,.3*k),(.1*k,.3*k)],.1*k),d*k,l,m,.07*k)
def coeurf(k,m,d=.5):ext([(k*sin(t)**3,k*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16) for t in[2*pi*i/72 for i in range(72)]],d,(0,0,0),m,.06)
def coupe():
    lathe([(.001,-.1),(.2,-.08),(.5,.15),(.66,.5),(.72,1.0),(.76,1.02),(.7,1.04),(.62,.55),(.4,.2),(.001,.05)],(0,0,0),ORR(),sub=2);cyl(.09,.4,(0,0,-.25),ORR());tor(.13,.05,(0,0,-.2),ORR())
    for s in(1,-1):tube([(s*.66,0,.85),(s*1.05,0,.8),(s*.98,0,.4),(s*.52,0,.2)],.06,ORR())
    cyl(.42,.14,(0,0,-.5),ORR(),bev=.03);cyl(.5,.3,(0,0,-.72),NOI(),bev=.05);etoile(.24,(0,-.72,.55),IVO(),.06)
def fusee():
    lathe([(.001,1.4),(.12,1.25),(.32,.85),(.42,.35),(.42,-.2),(.32,-.65),(.001,-.66)],(0,0,0),IVO(),sub=2);lathe([(.001,1.42),(.13,1.26),(.33,.84),(.001,.83)],(0,0,.01),L(R_),sub=2);tor(.33,.035,(0,0,.84),ORR());tor(.36,.04,(0,0,-.55),ORR())
    cyl(.2,.12,(0,-.4,.3),ORR(),FX,.03);cyl(.14,.14,(0,-.42,.3),L(B_),FX,.02)
    for a in(0,120,240):i=len(O);ext(rnd([(.3,0),(.8,-.5),(.8,-1.0),(.32,-.6)],.08),.1,(0,0,0),L(R_),.03);group((0,0,R(a-20)),(0,0,0),1,O[i:])
    lathe([(.001,-.65),(.22,-.7),(.2,-.95),(.001,-1.35)],(0,0,0),lum('#ffa53a',2),sub=2);group((R(8),R(35),0))
def fleurs(n,r,m,c):[sph(.16,(r*cos(2*pi*k/n),0,r*sin(2*pi*k/n)),m,(1.1,.4,1.1)) for k in range(n)];sph(r*.72,(0,-.05,0),c,(1,.35,1))
# ---- Fugitif
def coureur():
    m=L(C_);sph(.3,(.42,0,1.15),ORR());tube([(.2,0,.75),(.05,0,.4),(-.05,0,.05)],.22,m);tube([(-.05,0,.05),(.35,-.05,-.15),(.25,-.05,-.75)],.15,m);tube([(-.05,0,.05),(-.3,.05,-.4),(-.85,.05,-.45)],.15,m);tube([(.2,-.1,.72),(.5,-.15,.35),(.85,-.15,.5)],.11,m);tube([(.2,.1,.72),(-.25,.15,.75),(-.5,.15,.35)],.11,m);fin(0,-18)
def jumelles():
    for s in(1,-1):cyl(.42,.9,(s*.5,0,0),L(O_),FX,.06,r2=None);cyl(.3,.7,(s*.42,.6,0),NOI(),FX,.05);tor(.42,.05,(s*.5,-.46,0),ORR(),FX);sph(.36,(s*.5,-.4,0),L('#1c3f86',.05),(1,.35,1))
    box((.4,.5,.24),(0,.05,.05),NOI(),.05);cyl(.12,.3,(0,.1,.2),ORR());fin(22,-20)
def brouilleur():
    box((1.5,.6,1.0),(0,0,-.3),L(P_),.14);[cyl(.06,.9,(x,0,.6),ARG(),bev=.01) for x in(-.45,0,.45)];[sph(.11,(x,0,1.08),ORR()) for x in(-.45,0,.45)];box((1.05,.06,.34),(0,-.3,-.12),NOI(),.02);tube([(-.42,-.35,-.12),(-.2,-.35,-.12),(-.1,-.35,.02),(0,-.35,-.24),(.1,-.35,.02),(.2,-.35,-.12),(.42,-.35,-.12)],.025,lum('#f0a0ff',2));[cyl(.07,.06,(x,-.32,-.58),ORR(),FX,.01) for x in(-.3,0,.3)];fin()
def canard():
    m=L(J_);sph(.72,(0,0,-.3),m,(1.2,.9,.75));sph(.42,(-.45,0,.42),m);lathe([(.001,.5),(.1,.3),(.2,0),(.001,-.05)],(.75,0,-.2),m,sub=2);O[-1].rotation_euler=(0,R(40),0);sph(.2,(-.85,0,.36),L(O_),(1.2,.8,.4));[sph(.07,(-.6,s*.36,.55),NOI()) for s in(1,-1)];sph(.42,(.15,-.52,-.25),m,(1.1,.35,.6));tor(.33,.05,(-.38,0,.08),ORR());group((0,0,R(-18)))
def radar():cyl(1.1,.24,(0,0,0),ORR(),FX,.05);cyl(1.0,.28,(0,0,0),L('#0e5a3a'),FX,.02);[tor(r,.018,(0,-.15,0),lum('#5fe08a',.9),FX) for r in(.35,.7)];[box(s,(0,-.15,0),lum('#5fe08a',.7),0) for s in((1.9,.02,.025),(.025,.02,1.9))];box((.05,.03,.95),(.33,-.17,.33),lum('#b8ffcf',2.5),0,(0,R(45),0));sph(.09,(.5,-.18,-.25),ORR());sph(.09,(-.35,-.18,.45),L(R_));fin()
def bouclier(c=B_,signe=1):
    Pn=rnd([(0,1.15),(.9,.85),(.85,-.1),(0,-1.2),(-.85,-.1),(-.9,.85)],.14);ext(Pn,.22,(0,0,0),ORR(),.06);ext([(x*.84,y*.84) for x,y in Pn],.3,(0,-.02,0),L(c),.06)
    if signe:tube([(-.35,-.24,.02),(-.1,-.24,-.28),(.4,-.24,.4)],.085,IVO())
    fin()
def satellite():
    cyl(.32,1.0,(0,0,0),L(O_),(0,pi/2,0),.05);[tor(.32,.04,(x,0,0),ORR(),(0,pi/2,0)) for x in(-.3,.3)]
    for s in(1,-1):box((.9,.05,.6),(0,0,s*.85),L('#1b3f8e',.15),.02);[box((.02,.07,.6),(x,0,s*.85),ORR(),0) for x in(-.44,-.15,.15,.44)];cyl(.04,.4,(0,0,s*.4),ARG(),bev=0)
    lathe([(.001,0),(.2,.05),(.36,.2),(.4,.3)],(.5,0,0),IVO(),solid=.04);O[-1].rotation_euler=(0,pi/2,0);sph(.06,(.85,0,0),ORR());fin(10,-28,-38)
def drone():
    box((.7,.7,.34),(0,0,0),L(R_),.12);cyl(.17,.2,(0,-.36,0),ORR(),FX,.02);sph(.12,(0,-.45,0),NOI())
    for x in(1,-1):
        for y in(1,-1):tube([(x*.25,y*.25,.05),(x*.6,y*.5,.15),(x*.85,y*.75,.2)],.06,NOI());cyl(.07,.16,(x*.85,y*.75,.28),ORR());cyl(.44,.03,(x*.85,y*.75,.37),base_mat('#c9ccd6',.2,.6),bev=.01);tor(.46,.03,(x*.85,y*.75,.37),NOI())
    fin(28,-14)
def piege():
    m=ARG();tor(.9,.09,(0,0,0),m);[cyl(.12,.4,(.9*cos(R(a)),.9*sin(R(a)),.24),m,bev=0,r2=0) for a in range(0,360,30)];cyl(.34,.1,(0,0,0),L(R_));tor(.34,.04,(0,0,.04),ORR());box((1.9,.12,.05),(0,0,-.05),NOI(),.02);fin(32,-14)
def loupm(c=P_):
    D=rnd([(-1.2,.5),(-.5,.42),(0,.25),(.5,.42),(1.2,.5),(1.05,-.2),(.6,-.5),(.2,-.3),(0,-.1),(-.2,-.3),(-.6,-.5),(-1.05,-.2)],.18);y=lambda s:[(s*.55+.27*cos(t),.06+.15*sin(t)) for t in[2*pi*k/30 for k in range(30)]]
    ext(D,.2,(0,0,0),L(c),.05,holes=(y(1),y(-1)));[tube([(s*.55+.3*cos(t),-.13,.06+.18*sin(t)) for t in[2*pi*k/16 for k in range(17)]],.028,ORR()) for s in(1,-1)];sph(.09,(0,-.14,.12),ORR());fin(4,-20)
def orage():
    m=L('#343a52');[sph(r,(x,0,z),m,(1,.8,1)) for x,z,r in((-.6,.35,.42),(0,.6,.58),(.6,.35,.45),(.15,.25,.5),(-.25,.22,.42))];eclair(ORR(),.62,(.05,-.35,-.5),.35);fin(0,-14)
def trousse():box((1.9,.7,1.35),(0,0,-.1),L(V_),.18);box((1.93,.73,.06),(0,0,.2),ORR(),.01);tube([(-.4,0,.55),(-.38,0,.92),(.38,0,.92),(.4,0,.55)],.08,ORR());cyl(.42,.08,(0,-.36,-.1),IVO(),FX,.02);[box(s,(0,-.42,-.1),L(R_),.02) for s in((.5,.06,.17),(.17,.06,.5))];fin()
def caisse():
    m=mat('#a8703a');box((1.5,1.5,1.4),(0,0,0),m,.05)
    for z in(-.62,.62):[box(s,(0,0,z),ORR(),.02) for s in((1.58,1.58,.14),)]
    for x in(-.7,.7):
        for y in(-.7,.7):box((.16,.16,1.4),(x,y,0),ORR(),.02)
    etoile(.36,(0,-.78,0),IVO(),.08);fin(16,-30)
def piece():cyl(1.05,.2,(0,0,0),ORR(),FX,.06);tor(.88,.05,(0,-.1,0),ORR(),FX);etoile(.55,(0,-.13,0),IVO(),.1);fin(4,-28)
def tel():box((1.0,.16,1.95),(0,0,0),NOI(),.12);box((1.05,.1,2.0),(0,0,0),ORR(),.12);box((.88,.02,1.76),(0,-.085,0),L('#143a78',.06),.08);sph(.2,(0,-.1,.2),lum('#7fd0ff',1.2),(1,.2,1));fin(4,-28)
def menottes():
    for s in(1,-1):tor(.5,.11,(s*.68,0,-.2),ARG(),(pi/2,0,0));box((.34,.26,.3),(s*.68,0,.34),L(O_),.06)
    [tor(.13,.04,(x,0,.5),ORR(),(pi/2 if k%2 else 0,0,0)) for k,x in enumerate((-.36,-.18,0,.18,.36))];fin(10,-14)
def code():box((2.1,.4,1.2),(0,0,0),L(C_),.16);box((1.7,.1,.6),(0,-.19,0),NOI(),.04);[sph(.12,(x,-.26,0),ORR()) for x in(-.57,-.19,.19,.57)];fin()
def pouvoirs():eclair(L(P_),1,(0,0,0),.6);eclair(ORR(),.86,(0,.02,0),.76);fin(0,-24)
def pionc(c,x=0,y=0,k=1):
    m=L(c);lathe([(.001,0),(.6,0),(.63,.05),(.63,.11),(.56,.155),(.53,.25),(.44,.36),(.345,.56),(.275,.8),(.225,1.0),(.205,1.2),(.001,1.22)],(x,y,-.9),m,sub=2);O[-1].scale=(k,)*3
    for z,r,q in((.178,.565,.022),(1.1,.215,.03)):tor(r*k,q*k,(x,y,z*k-.9),ORR())
    sph(.4*k,(x,y,1.54*k-.9),ORR(),(.94,.97,1.08))
def equipe():pionc(O_,-.42,.2,1);pionc(C_,.5,-.3,.88)
def flocon(c='#5fb4f0'):
    m=L(c)
    for a in range(0,180,60):
        i=len(O);cyl(.09,2.3,(0,0,0),m,bev=.03)
        for s in(1,-1):
            for q in(1,-1):cyl(.07,.5,(q*.17,0,s*.75),m,(0,R(q*s*45),0),.02)
        group((0,R(a),0),(0,0,0),1,O[i:])
    sph(.2,(0,-.02,0),ORR());fin(4,-20)
def sardines():
    ext(rond2(2.1,1.5,.4),.4,(0,0,0),ARG(),.08);ext(rond2(1.75,1.15,.3),.1,(0,-.19,0),NOI(),.02)
    for z in(-.33,0,.33):sph(.34,(-.08,-.26,z),L('#3f7fc8'),(1.7,.4,.42));ext([(.45,0),(.75,.15),(.75,-.15)],.08,(0,-.27,z),ORR(),.02);sph(.035,(-.48,-.38,z+.04),IVO())
    tor(.14,.04,(.75,-.22,.55),ORR(),FX);fin(6,-20)
def bombe():
    sph(1.0,(0,0,0),NOI());i=len(O);cyl(.32,.26,(0,0,1.0),ORR(),bev=.03);tor(.36,.06,(0,0,.9),ORR());group((0,R(28),0),(0,0,0),1,O[i:]);P0=[(.52,0,1.0),(.7,0,1.3),(1.0,-.05,1.4),(1.25,-.05,1.2)];tube(P0,.055,mat('#c9a06a'));etincelle((1.27,-.06,1.18),.26);fin(6,-12)
def etincelle(l,k):
    sph(.4*k,l,lum('#fff0b0',9))
    for a in range(0,360,45):i=len(O);cyl(.09*k,(1.2 if a%90==0 else .8)*k,(0,0,.6*k),lum('#ffb52e',5),bev=0,r2=0);group((0,R(a+12),0),l,1,O[i:])
def cible():tor(.85,.13,(0,0,0),L(R_),FX);[cyl(.07,.55,(.95*sin(R(a)),-.02,.95*cos(R(a))),ORR(),(0,R(a),0),.02) for a in(0,90,180,270)];i=len(O);pionc('#30323c');group((0,0,0),(0,0,-.12),.55,O[i:]);fin(0,-18)
def meteore():
    m=mat('#7a5230');sph(.62,(-.4,-.1,-.4),m);[sph(r,(x,y,z),NOI(),(1,.5,1)) for x,y,z,r in((-.6,-.62,-.25,.13),(-.2,-.66,-.55,.1),(-.55,-.6,-.7,.08))]
    for k,c,y in((1,O_,.05),(.7,J_,-.02)):i=len(O);lathe([(.001,2.2*k),(.18*k,1.5*k),(.5*k,.5*k),(.66*k,0),(.5*k,-.3*k),(.001,-.45*k)],(0,0,0),L(c) if k==1 else lum('#ffc23a',1.2),sub=2);group((0,R(45),0),(-.4,.1+y*3,-.4),1,O[i:])
    fin(0,-8)
def drapeau(c):
    cyl(.06,2.3,(-.75,0,0),ORR(),bev=.02);sph(.13,(-.75,0,1.2),ORR());V=[];F=[];n=24
    for i in range(n+1):
        for j in range(9):V.append((-.7+1.6*i/n,.16*sin(i/n*6.5)*(i/n+.25),1.0-1.05*j/8+.05*sin(i/n*5)))
    for i in range(n):
        for j in range(8):F.append((i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j))
    me=bpy.data.meshes.new('d');me.from_pydata(V,[],F);o=bpy.data.objects.new('d',me);bpy.context.collection.objects.link(o);me.materials.append(L(c));[setattr(p,'use_smooth',True) for p in me.polygons];s=o.modifiers.new('s','SOLIDIFY');s.thickness=.05;O.append(o);fin(4,-16)
FUGITIF=dict(fugitif=coureur,chasseur=jumelles,brouilleur=brouilleur,leurre=canard,radar=radar,bouclier=bouclier,scan=satellite,drone=drone,piege=piege,masque=loupm,blackout=orage,trousse=trousse,caisse=caisse,coeur=lambda:(coeurf(1.1,L(R_)),fin(0,-22)),piece=piece,poche=tel,capture=menottes,code=code,pouvoirs=pouvoirs,equipe=equipe,trophee=lambda:(coupe(),fin(6,-14)),gel=flocon,sardines=sardines,bombe=bombe,assassin=cible,meteore=meteore,drapeau=lambda:drapeau(O_))
FUGITIF['drapeau-c']=FUGITIF['drapeau'];FUGITIF['drapeau-f']=lambda:drapeau(C_)
# ---- Course de fous (vus d'un peu plus haut)
def tronc(h=.6,r=.12):cyl(r,h,(0,0,h/2-1),mat('#7a4a26'),bev=.02)
def arbre():tronc(.8);[sph(r,(x,y,z),L('#2f8a45')) for x,y,z,r in((0,0,.55,.7),(-.45,-.1,.2,.5),(.45,-.1,.2,.5),(0,-.35,.15,.5))];tor(.16,.04,(0,0,-.3),ORR())
def sapin():tronc(.5);[(cyl(r,.8,(0,0,z),L('#1f7a48'),bev=.03,r2=.05),tor(r*.97,.03,(0,0,z-.39),ORR())) for r,z in((.8,-.2),(.62,.3),(.44,.78))];sph(.1,(0,0,1.22),ORR())
def banane():
    c=L('#f0b81a')
    for x,a in((0,0),(.3,16),(.6,32)):
        i=len(O);tube([(-.95,0,.75),(-.6,0,-.1),(.1,0,-.55),(.85,0,-.35)],.21,c);sph(.21,(.85,0,-.35),c);sph(.1,(1.02,0,-.28),NOI());group((0,R(-a),R(a*.7)),(x*.15,-x*.7,x*.3),1,O[i:])
    cyl(.16,.42,(-.95,-.15,.92),mat('#7a5a1e'),(0,R(-15),0),.04);tor(.27,.06,(-.88,-.15,.68),ORR(),(0,R(-20),0))
def bonhomme():
    m=IVO();sph(.7,(0,0,-.4),m);sph(.46,(0,0,.5),m);cyl(.09,.5,(0,-.62,.5),L(O_),(pi/2,0,0),.01,r2=.01);[sph(.06,(s*.17,-.41,.62),NOI()) for s in(1,-1)];[sph(.06,(0,-.68,z),ORR()) for z in(-.2,-.45)];tor(.42,.11,(0,0,.1),L(B_));cyl(.5,.06,(0,0,.86),NOI(),bev=.02);cyl(.32,.5,(0,0,1.1),NOI(),bev=.04);tor(.33,.04,(0,0,.95),ORR());[tube([(s*.6,0,-.2),(s*.95,0,.1),(s*1.1,0,.35)],.05,mat('#7a4a26')) for s in(1,-1)]
def cactus():
    m=L('#2f8a4a');cyl(.32,1.9,(0,0,-.05),m,bev=.28);[tube([(s*.25,0,z),(s*.75,0,z+.02),(s*.78,0,z+.6)],.19,m) for s,z in((1,-.1),(-1,.15))];sph(.13,(0,-.05,.95),L('#e0508a'));lathe([(.3,-1.25),(.5,-1.25),(.62,-.85),(.66,-.8)],(0,0,0),ORR(),solid=.05)
def cadeau():box((1.5,1.5,1.2),(0,0,-.2),L(R_),.06);box((1.62,1.62,.34),(0,0,.5),L(R_),.05);[box(s,(0,0,z),ORR(),.02) for s,z in(((.26,1.54,1.22),-.2),((1.54,.26,1.22),-.2),((.26,1.66,.36),.5),((1.66,.26,.36),.5))];[tube([(0,0,.7),(s*.45,0,1.15),(s*.7,0,.9),(0,0,.7)],.09,ORR()) for s in(1,-1)];group((0,0,R(-28)))
def quad(c,k=1):
    m=L(c);sph(.6,(0,0,0),m,(1.35,.8,.8));[cyl(.12,.8,(x,y,-.65),m,bev=.03) for x in(-.5,.5) for y in(-.25,.25)];[cyl(.13,.1,(x,y,-1.02),ORR(),bev=.02) for x in(-.5,.5) for y in(-.25,.25)];return m
def chameau():m=quad('#c98f4a');sph(.36,(.05,0,.5),m,(1,.8,1.1));tube([(-.6,0,.1),(-.95,0,.2),(-1.0,0,.75)],.19,m);sph(.24,(-1.12,0,.95),m,(1.5,.9,.9));[sph(.05,(-1.2,s*.2,1.03),NOI()) for s in(1,-1)];box((.5,1.0,.08),(.05,0,.32),L(R_),.03);tor(.2,.04,(-1.0,0,.45),ORR());group((0,0,R(22)))
def vache():
    m=quad('#efe9dd');n=NOI();[sph(r,(x,-.42,z),n,(1,.25,1)) for x,z,r in((.3,.12,.26),(-.2,-.15,.18),(.65,-.1,.14))];sph(.36,(-.95,-.05,.38),m,(1,.95,1.1));sph(.24,(-1.15,-.12,.22),L('#e08a9a'),(1,1,.8));[sph(.05,(-1.12+.1*(s>0),-.05-s*.24,.52),n) for s in(1,-1)];[cyl(.06,.3,(-.9,s*.22,.8),ORR(),(R(-s*25),0,0),bev=0,r2=.01) for s in(1,-1)];[sph(.15,(-.85,s*.42,.6),n,(.6,1.2,.6)) for s in(1,-1)];tor(.3,.05,(-.7,0,.12),ORR(),(0,R(65),0));sph(.1,(-.95,0,-.15),ORR());group((0,0,R(28)))
def geant():cyl(.07,1.9,(0,0,-.2),NOI(),bev=.02);[tor(.08,.03,(0,0,z),ORR()) for z in(-1.0,.6)];etoile(.42,(0,0,.95),ORR(),.2);[etoile(.17,(x,0,z),IVO(),.08) for x,z in((-.6,.7),(.55,.3),(.6,1.25))];group((0,R(25),0))
def glace():box((1.7,1.7,1.7),(0,0,0),L('#6fc0ee',.06),.14);box((1.0,1.0,1.0),(0,0,0),IVO(),.1);group((0,0,R(-32)))
def immeuble(c,w,h,enseigne=None):
    box((w,1.1,h),(0,0,h/2-1.1),L(c),.05);box((w+.12,1.22,.12),(0,0,h-1.08),ORR(),.03);l=lum('#ffd98a',1.1);n=int(w/.42)
    for i in range(n):
        for j in range(int(h/.45)-1):box((.22,.05,.26),(-w/2+w*(i+.5)/n,-.56,h-1.45-j*.45),l if (i*3+j*5)%4 else NOI(),.01)
    box((.34,.08,.42),(0,-.56,-.9),ORR(),.02)
    if enseigne:cyl(.32,.12,(0,-.45,h-.8),IVO(),FX,.03);txt(enseigne,.42,.06,(0,-.55,h-.8),L(R_),.01)
    group((0,0,R(-24)))
def maison(c='#efe4cf',t='#b5382c'):box((1.5,1.2,1.0),(0,0,-.5),mat(c),.04);ext([(-1.0,0),(1.0,0),(0,.85)],1.45,(0,0,0),L(t),.05);cyl(.04,1.5,(0,0,.82),ORR(),FX,0);box((.32,.06,.6),(-.3,-.6,-.7),mat('#7a4a26'),.02);box((.36,.06,.34),(.35,-.6,-.42),lum('#ffd98a',1.2),.02);box((.24,.24,.6),(.5,.15,.6),mat('#8a4a36'),.03);group((0,0,R(-28)))
def magasin():box((1.7,1.1,1.1),(0,0,-.45),mat('#efe4cf'),.04);[box((.27,.5,.1),(-.68+.272*k,-.75,.2),L(R_) if k%2 else IVO(),.03,(R(-28),0,0)) for k in range(6)];box((1.76,1.16,.14),(0,0,.15),ORR(),.03);box((.8,.06,.55),(.3,-.56,-.4),lum('#ffd98a',1.2),.02);box((.36,.06,.75),(-.5,-.56,-.6),L(B_),.02);group((0,0,R(-24)))
def manchot():
    n=NOI();sph(.75,(0,0,-.2),n,(.95,.85,1.25));sph(.62,(0,-.2,-.3),IVO(),(.9,.8,1.2));sph(.48,(0,0,.75),n);[sph(.22,(s*.17,-.3,.72),IVO(),(1,.7,1.2)) for s in(1,-1)];[sph(.06,(s*.17,-.47,.78),n) for s in(1,-1)];cyl(.12,.35,(0,-.55,.62),ORR(),(pi/2,0,0),.01,r2=.01);[sph(.35,(s*.75,0,-.1),n,(.35,.7,1.5)) for s in(1,-1)];[sph(.24,(s*.3,-.3,-1.12),ORR(),(1,1.4,.4)) for s in(1,-1)]
def moai():
    m=mat('#8b8f98',.5);lathe([(.001,1.15),(.4,1.12),(.52,.9),(.52,.2),(.58,-.4),(.5,-.95),(.6,-1.1),(.001,-1.1)],(0,0,0),m,mod=lambda x,y,z:(x*1.05,y*.95,z),sub=2);box((1.0,.35,.2),(0,-.42,.62),m,.08);ext(rnd([(-.1,.55),(.1,.55),(.2,-.1),(-.2,-.1)],.05),.4,(0,-.6,0),m,.06);box((.5,.2,.1),(0,-.52,-.4),NOI(),.04);[sph(.1,(s*.25,-.45,.42),ORR(),(1.3,.6,.7)) for s in(1,-1)];group((0,0,R(-22)))
def montagne():
    me=lambda:None;cyl(1.15,1.7,(0,0,-.15),mat('#6b4a34'),bev=.02,r2=.03,v=7);O[-1].modifiers.clear();[setattr(p,'use_smooth',False) for p in O[-1].data.polygons];cyl(.46,.68,(0,0,.4),IVO(),bev=0,r2=.02,v=7);O[-1].modifiers.clear();[setattr(p,'use_smooth',False) for p in O[-1].data.polygons];cyl(.7,1.0,(.75,-.2,-.5),mat('#7a563c'),bev=0,r2=.02,v=6);tor(1.2,.05,(0,0,-1.0),ORR())
def palmier():
    tube([(0,0,-1.1),(.12,0,-.3),(0,0,.6)],.12,mat('#8a5a30'));m=L('#2a8a48')
    for a in range(0,360,52):i=len(O);ext(rnd([(0,-.02),(.45,.28),(1.05,-.18),(.5,.02)],.05),.2,(0,0,0),m,.03);group((0,0,R(a)),(0,0,.6),1,O[i:])
    [sph(.14,(.16*cos(R(a)),.16*sin(R(a))-.05,.5),ORR()) for a in(0,120,240)]
def poule():
    m=IVO();sph(.7,(0,0,-.35),m,(1.1,.85,.9));sph(.4,(-.35,-.05,.5),m);tube([(-.2,0,.1),(-.33,0,.35)],.32,m);[sph(.14,(-.5+.18*k,0,.92+.05*(k==1)),L(R_)) for k in range(3)];cyl(.12,.32,(-.8,-.08,.48),ORR(),(0,R(-90),0),.01,r2=.01);sph(.11,(-.68,-.1,.25),L(R_),(.8,.6,1.3));[sph(.055,(-.52,s*.3-.05,.6),NOI()) for s in(1,-1)];[sph(.3,(.75,0,.0+.22*k),m,(.6,.4,1)) for k in(0,1)];sph(.4,(.1,-.5,-.35),m,(1.1,.3,.7));[cyl(.05,.4,(s*.2,0,-1.1),ORR()) for s in(1,-1)];group((0,0,R(24)))
def robot():
    box((1.4,1.0,1.1),(0,0,.2),L('#c9ccd6'),.18);box((1.1,.1,.5),(0,-.48,.3),NOI(),.05);[sph(.13,(s*.28,-.54,.3),lum('#5fd0ff',3)) for s in(1,-1)];box((.6,.08,.1),(0,-.5,-.15),ORR(),.02);[(cyl(.14,.14,(s*.76,0,.2),ORR(),(0,pi/2,0)),cyl(.03,.5,(s*.76,0,.55),ARG(),bev=0),sph(.1,(s*.76,0,.85),L(R_))) for s in(1,-1)];cyl(.35,.25,(0,0,-.45),ORR());box((1.1,.8,.5),(0,0,-.8),L(R_),.14);group((0,0,R(-18)))
def rocher():
    import random;random.seed(4)
    for l,k in(((0,0,-.2),.85),((.65,-.25,-.55),.5),((-.7,-.15,-.6),.45)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=k,location=l);o=bpy.context.object;[setattr(v,'co',v.co*random.uniform(.82,1.12)) for v in o.data.vertices];o.data.materials.append(mat('#a5a9b4'));O.append(o)
def taxi():
    m=L(J_);box((2.3,1.05,.5),(0,0,-.25),m,.16);ext(rnd([(-.75,0),(.75,0),(.45,.55),(-.5,.55)],.12),.9,(0,0,-.02),NOI(),.05);box((.95,.85,.1),(-.02,0,.55),m,.04);box((.42,.25,.18),(0,0,.7),ORR(),.04)
    for x in(-.7,.7):
        for s in(1,-1):cyl(.29,.2,(x,s*.48,-.5),NOI(),FX,.05);cyl(.15,.24,(x,s*.48,-.5),ORR(),FX,.02)
    [box((.12,.02,.12),(-.66+.12*k,-.54,-.17-.12*(k%2)),NOI(),0) for k in range(12)];[sph(.1,(-1.13,s*.35,-.22),lum('#fff0c0',2)) for s in(1,-1)];group((0,0,R(28)))
def tente():ext([(-1.1,0),(1.1,0),(0,1.4)],1.7,(0,0,-.8),L(V_),.04);ext([(-.4,0),(.4,0),(0,1.0)],.1,(0,-.86,-.78),NOI(),.02);[cyl(.04,1.85,(s*.55,-.86,-.1),ORR(),(0,R(-s*38),0),0) for s in(1,-1)];sph(.09,(0,-.86,.65),ORR());group((0,0,R(-28)))
def tornade():
    m=L('#5a78c8')
    for k in range(7):t=k/6;tor(.16+.85*t,.1+.05*t,(.18*sin(k*1.4),0,-1.0+2*t),ORR() if k==3 else m,(R(6),0,0))
def tournesol():i=len(O);[sph(.27,(.72*cos(2*pi*k/14),.03*(k%2),.72*sin(2*pi*k/14)),L(J_),(1,.35,1)) for k in range(14)];sph(.55,(0,-.05,0),mat('#4a2a18'),(1,.35,1));tor(.5,.045,(0,-.13,0),ORR(),FX);group((R(-12),0,0),(0,-.1,.55),.8,O[i:]);cyl(.07,1.4,(0,0,-.5),L(V_));[sph(.3,(s*.32,0,-.65),L(V_),(1.1,.4,.45)) for s in(1,-1)]
COURSE=dict(arbre=arbre,banane=banane,bonhomme=bonhomme,bouclier=lambda:bouclier(B_,0),cactus=cactus,cadeau=cadeau,chameau=chameau,eclair=lambda:(eclair(ORR(),1,(0,0,0),.5),fin(0,-24)),geant=geant,glace=glace,hotel=lambda:immeuble('#c8564a',1.7,2.0,'H'),immeuble=lambda:immeuble('#4a5a86',1.3,2.4),magasin=magasin,maison=maison,manchot=manchot,moai=moai,montagne=montagne,palmier=palmier,poule=poule,robot=robot,rocher=rocher,sapin=sapin,taxi=taxi,tente=tente,tornade=tornade,tournesol=tournesol,trophee=lambda:(coupe(),fin(6,-14)),turbo=fusee,vache=vache,verglas=flocon)
# ---- Le plus proche gagne : les thèmes
def patte():m=L('#d9742a');sph(.62,(0,0,-.4),m,(1.1,.45,.9));[sph(.27,(x,0,z),m,(.85,.55,1.25)) for x,z in((-.85,.15),(-.32,.72),(.32,.72),(.85,.15))];tor(1.32,.05,(0,.05,0),ORR(),FX);fin(0,-18)
def os_():m=IVO();cyl(.2,1.5,(0,0,0),m);[sph(.32,(x,0,z),m) for x in(-.24,.24) for z in(-.85,.85)];tor(.22,.05,(0,0,0),ORR());group((0,R(40),0));fin(0,-12)
def planete():sph(.85,(0,0,0),L('#6a35b0'));i=len(O);tor(1.35,.1,(0,0,0),ORR());O[-1].scale=(1,1,.3);tor(1.15,.03,(0,0,0),ORR());group((R(14),R(-20),0),(0,0,0),1,O[i:]);[sph(.09,(x,-.4,z),ORR()) for x,z in((-1.2,.95),(1.1,.95))]
def globe():
    sph(.95,(0,0,0),L('#1c4f9e'))
    import random;random.seed(9)
    for th,ph,s in((-35,20,.42),(-20,-15,.36),(20,30,.34),(35,-5,.42),(5,55,.3),(50,35,.26),(-60,-35,.3),(12,-50,.24)):
        d=Vector((sin(R(th))*cos(R(ph)),-cos(R(th))*cos(R(ph)),sin(R(ph))));sph(s,tuple(d*.72),ORR())
    tor(1.12,.05,(0,0,0),ORR(),FX);cyl(.05,2.4,(0,0,0),ORR(),bev=0);cyl(.5,.12,(0,0,-1.28),NOI());group((0,R(20),0))
def sablier():
    for z in(-1.05,1.05):cyl(.75,.18,(0,0,z),ORR(),bev=.05)
    lathe([(.001,-.95),(.55,-.95),(.58,-.6),(.3,-.2),(.08,0),(.3,.2),(.58,.6),(.55,.95),(.001,.95)],(0,0,0),base_mat('#e8f0ff',.03,0,1),sub=2);O[-1].active_material.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.95
    lathe([(.001,-.25),(.1,-.3),(.46,-.85),(.46,-.92),(.001,-.92)],(0,0,0),L(O_),sub=1);lathe([(.001,.02),(.06,.08),(.42,.5),(.001,.52)],(0,0,0),L(O_),sub=1);[cyl(.05,2.0,(.62*cos(R(a)),.62*sin(R(a)),0),ORR(),bev=0) for a in(20,140,260)];fin(4,-14)
def ballon():sph(1.0,(0,0,0),IVO());[(cyl(.3,.1,tuple(Vector(d).normalized()*.965),NOI(),Vector(d).to_track_quat('Z','Y').to_euler(),.02,v=5),tor(.3,.02,tuple(Vector(d).normalized()*1.0),ORR(),Vector(d).to_track_quat('Z','Y').to_euler())) for d in((0,-1,.1),(.9,-.5,.5),(-.9,-.5,.5),(.6,-.6,-.75),(-.6,-.6,-.75),(0,-.35,1))]
def burger():
    p=mat('#d9903a');lathe([(.001,.85),(.4,.8),(.8,.55),(.98,.2),(.95,.08),(.001,.06)],(0,0,0),p,sub=2);cyl(.96,.3,(0,0,-.75),p,bev=.12);cyl(1.0,.26,(0,0,-.42),mat('#5a2c18'),bev=.1);box((1.55,1.55,.07),(0,0,-.24),L(J_),.02,(0,0,R(45)));tor(.88,.1,(0,0,-.12),L(V_));cyl(.9,.12,(0,0,-.02),L(R_),bev=.05);[sph(.055,(.62*cos(a)*q,.62*sin(a)*q,.85-.42*q*q),ORR(),(1,1.5,.7)) for a,q in((-1.2,.6),(-2.1,.8),(-.4,.8),(-1.6,1.05),(-2.8,.6),(-.9,1.05),(-1.6,.2))]
def de(c='#a81f52'):
    box((1.6,1.6,1.6),(0,0,0),L(c),.2);b=ORR()
    for x,z in((-.42,.42),(.42,.42),(0,0),(-.42,-.42),(.42,-.42)):cyl(.15,.06,(x,-.79,z),b,FX,.02)
    [cyl(.15,.06,(.79,y,z),b,(0,pi/2,0),.02) for y,z in((-.4,-.4),(.4,.4))];cyl(.17,.06,(0,0,.79),b,bev=.02);group((R(18),R(-8),R(-32)))
THEMES={'animaux':patte,'corps-humain':os_,'espace':planete,'france-et-monde':globe,'histoire':sablier,'sport':ballon,'miam':burger,'objets-et-chiffres':de}
# ---- Mini-jeux en rafale
def cochon():
    m=L('#e8799a');sph(.95,(0,0,0),m,(1,.9,.92));sph(.33,(0,-.86,-.05),L('#f09ab4'),(1.15,.5,.85));[sph(.07,(s*.13,-1.02,-.05),L('#8a2a48'),(.8,.5,1.3)) for s in(1,-1)];[sph(.08,(s*.36,-.78,.32),NOI()) for s in(1,-1)];[ext(rnd([(-.22,0),(.22,0),(s*.1,.42)],.06),.14,(s*.55,-.1,.7),m,.04) for s in(1,-1)];[cyl(.17,.4,(s*.42,-.1,-.85),m,bev=.05) for s in(1,-1)];tor(.13,.04,(0,-1.0,-.28),ORR(),FX)
def poussin():
    m=L(J_);sph(.9,(0,0,-.05),m,(1,.9,1.02));[sph(.08,(s*.3,-.76,.25),NOI()) for s in(1,-1)];cyl(.2,.36,(0,-.95,0),L(O_),(pi/2,0,0),.02,r2=.01,v=24);[sph(.36,(s*.9,-.05,-.15),m,(.35,.7,1)) for s in(1,-1)];[tube([(x,0,.85),(x*1.8,0,1.1),(x*3.2,.05,1.22)],.06,m) for x in(-.07,.02,.1)];[sph(.22,(s*.32,-.25,-.98),ORR(),(1,1.4,.4)) for s in(1,-1)]
def mouton():
    m=mat('#f3ece0');[sph(.36,(.72*cos(2*pi*k/11),.1,.68*sin(2*pi*k/11)),m) for k in range(11)];[sph(.3,(.4*cos(2*pi*k/7),-.35,.4*sin(2*pi*k/7)+.12),m) for k in range(7)];sph(.75,(0,.05,0),m);n=L('#2a2c3a');sph(.44,(0,-.66,-.08),n,(.9,.7,1.1));[(sph(.1,(s*.16,-.95,.02),IVO()),sph(.05,(s*.16,-1.04,.02),NOI())) for s in(1,-1)];[sph(.17,(s*.5,-.6,.12),n,(1.4,.5,.6)) for s in(1,-1)];[cyl(.12,.45,(s*.35,-.1,-1.0),n,bev=.03) for s in(1,-1)];sph(.12,(0,-.72,-.62),ORR())
def feu():box((.95,.6,2.3),(0,0,0),NOI(),.2);tor(0.001,.001,(0,0,0),NOI());[(cyl(.32,.1,(0,-.3,z),ORR(),FX,.02),sph(.26,(0,-.33,z),m,(1,.5,1))) for z,m in((.7,L('#5a1218')),(0,L('#5a3c0c')),(-.7,lum('#35e07a',2.2)))];fin(4,-24)
def buzzer():cyl(1.05,.4,(0,0,-.4),NOI(),bev=.12);tor(.82,.07,(0,0,-.18),ORR());lathe([(.001,.45),(.35,.42),(.66,.25),(.76,0),(.76,-.2),(.001,-.2)],(0,0,0),L(R_),sub=2);fin(22,0)
def chrono():cyl(.95,.3,(0,0,-.1),ORR(),FX,.06);cyl(.84,.34,(0,0,-.1),IVO(),FX,.03);[box((.05,.03,.16),(.68*sin(R(a)),-.19,-.1+.68*cos(R(a))),NOI(),0,(0,R(a),0)) for a in range(0,360,30)];box((.08,.05,.62),(.2,-.22,.1),L(R_),.01,(0,R(45),0));sph(.1,(0,-.2,-.1),ORR());cyl(.13,.25,(0,0,.95),ORR());cyl(.22,.16,(0,0,1.12),L(R_));fin(4,-18)
def vide():box((1.4,.9,.5),(-.7,0,-.8),mat('#8a5230'),.06);box((1.44,.94,.08),(-.7,0,-.52),ORR(),.02);i=len(O);auto(R_);group((0,R(12),0),(-.15,0,.0),.8,O[i:]);fin(8,-14)
def auto(c):
    m=L(c);box((2.1,.95,.42),(0,0,-.15),m,.15);ext(rnd([(-.7,0),(.6,0),(.35,.5),(-.45,.5)],.12),.8,(0,0,.04),NOI(),.05);box((.8,.76,.08),(-.05,0,.56),m,.03);[(cyl(.26,.2,(x,s*.44,-.36),NOI(),FX,.05),cyl(.13,.24,(x,s*.44,-.36),ORR(),FX,.02)) for x in(-.62,.62) for s in(1,-1)];sph(.09,(1.03,-.3,-.12),lum('#fff0c0',2))
def forme(k,c):
    m=L(c)
    if k==0:sph(1.0,(0,0,0),m)
    elif k==1:box((1.7,.7,1.7),(0,0,0),m,.22)
    elif k==2:ext(rnd([(0,1.05),(1.15,-.9),(-1.15,-.9)],.22),.6,(0,0,0),m,.14)
    else:etoile(1.2,(0,0,0),m,.55,.52,.13)
    if k:fin(4,-14)
def spectre():
    lathe([(.001,1.15),(.25,1.12),(.55,.9),(.7,.5),(.74,-.1),(.8,-.75),(.72,-.95),(.6,-.8)],(0,0,0),L('#dfe6f2'),mod=lambda x,y,z:(x,y,z+(.16*sin(6*math.atan2(y,x)) if z<-.5 else 0)),sub=2);[sph(.12,(s*.24,-.64,.45),NOI(),(1,.5,1.4)) for s in(1,-1)];sph(.1,(0,-.73,.1),NOI(),(1,.5,1.3))
RAFALE=dict(cochon=cochon,poussin=poussin,mouton=mouton,feu=feu,martele=buzzer,chrono=chrono,vide=vide,voiture=lambda:(auto(R_),fin(8,-20)),fantome=spectre,**{'voiture-'+c:(lambda c=c:(auto('#'+c),fin(8,-20))) for c in 'ff5d6c 3f9bff 22c98a ffbf2b b06bff ff8a3c 23c7e0 ff6fc0 a6d83a 8d9bff e0a27a c9ced8'.split()},**{f'{n}-{t}':(lambda k=k,c=c:forme(k,c)) for k,n in enumerate(('rond','carre','triangle','etoile')) for t,c in dict(r=R_,b=B_,v=V_,j=J_,o=O_,t=C_,p='#e8709a',n='#f3ece0').items() if t in 'rbvjn' or n+t in('rondp','carret','etoileo')})
# ---- Nouveaux jeux, et récompenses du passe
def menteur():
    m=L('#4a2470');V=lathe([(.001,1.15),(.35,1.1),(.68,.85),(.82,.4),(.76,-.15),(.55,-.7),(.28,-1.05),(.001,-1.15)],(0,0,0),m,mod=lambda x,y,z:(x,min(y,.05)*.75,z),sub=2)
    for s in(1,-1):sph(.2,(s*.33,-.45,.25),NOI(),(1.25,.5,.65));tube([(s*.33+.29*cos(t),-.53+.09*abs(cos(t))*1.2,.25+.17*sin(t)) for t in[2*pi*k/16 for k in range(17)]],.032,ORR());tube([(s*.1,-.6,.55),(s*.36,-.55,.68),(s*.62,-.36,.55)],.03,ORR());tube([(s*.72,.02,.3),(s*1.05,.3,.15),(s*1.2,.35,-.4),(s*1.0,.3,-.95)],.06,NOI())
    cyl(.2,2.0,(0,-1.45,-.02),ORR(),(R(86),0,0),.01,r2=.025);tor(.21,.035,(0,-.52,.0),ORR(),FX);tube([(-.24,-.5,-.52),(0,-.57,-.58),(.24,-.5,-.52)],.035,ORR());group((R(4),0,R(-40)),(0,0,0),1.05)
def telephone():   # un combiné, dont le fil en ressort finit en crayon
    m=L('#a52a68');n=len(O);tube([(-.92,0,.0),(-.62,0,.3),(0,0,.42),(.62,0,.3),(.92,0,.0)],.2,m)
    for s in(1,-1):
        i=len(O);cyl(.4,.34,(0,0,-.08),m,bev=.1);cyl(.42,.09,(0,0,-.27),ORR(),bev=.03);cyl(.35,.1,(0,0,-.32),NOI(),bev=.03);[sph(.045,(.17*cos(2*pi*k/6),.17*sin(2*pi*k/6),-.37),ORR()) for k in range(6)];group((0,R(-s*12),0),(s*.98,0,-.02),1,O[i:])
    group((R(-14),R(-38),0),(-.12,0,.42),1.02,O[n:])
    n=len(O);cyl(.155,1.5,(0,0,.1),L(J_),bev=.02,v=6);cyl(.165,.16,(0,0,.9),ORR(),bev=.02);sph(.16,(0,0,1.02),L('#a52a68'),(1,1,.9));cyl(.05,.36,(0,0,-.83),mat('#f3ece0'),bev=0,r2=.155,v=48);cyl(.004,.13,(0,0,-1.0),NOI(),bev=0,r2=.055,v=32);group((0,R(38),0),(.62,-.5,-.62),1.05,O[n:])
    # le fil : une hélice le long d'une courbe, du bas du combiné au bout du crayon
    P=[];A0,B0,C0,D0=(-.92,0,-.42),(-1.25,-.2,-1.5),(.3,-.3,-1.75),(.2,-.45,-1.1)
    N=230
    for k in range(N):
        t=k/(N-1);q=1-t;c=[q**3*a+3*q*q*t*b+3*q*t*t*c_+t**3*d for a,b,c_,d in zip(A0,B0,C0,D0)];v=[3*q*q*(b-a)+6*q*t*(c_-b)+3*t*t*(d-c_) for a,b,c_,d in zip(A0,B0,C0,D0)];h=math.hypot(v[0],v[2]) or 1;nx,nz=-v[2]/h,v[0]/h;a=2*pi*13*t;r=.13*min(1,t*12,q*12)
        P.append((c[0]+nx*r*cos(a),c[1]+r*sin(a),c[2]+nz*r*cos(a)))
    tube(P,.036,NOI() if ST_!='laque' else ORR())
def tournoi():   # la coupe du vainqueur, sur un socle laqué bleu
    coupe();cyl(.62,.34,(0,0,-1.02),L('#2446c8'),bev=.05);tor(.61,.03,(0,0,-.86),ORR());cyl(.76,.16,(0,0,-1.25),NOI(),bev=.05);tor(.67,.045,(0,0,.86),L('#2446c8'))
def cadran():   # Sur la même longueur d'onde : un cadran en demi-cercle, la zone à viser en or, une aiguille
    arc=lambda r,a,b,n=48:[(r*cos(R(a+(b-a)*k/n)),r*sin(R(a+(b-a)*k/n))) for k in range(n+1)]
    part=lambda a,b,m,y,r=1.22:ext(arc(r,a,b,16)+arc(.36,b,a,8),.08,(0,y,-.55),m,.012)
    ext(rnd(arc(1.5,0,180)+[(-1.5,-.42),(1.5,-.42)],.06),.5,(0,0,-.55),L('#8f2a78'),.09);ext(arc(1.32,0,180),.1,(0,-.24,-.55),NOI(),.02);tube([(x,-.29,z-.55) for x,z in arc(1.34,0,180,32)],.045,ORR())
    for a,b,m in((101,115,IVO()),(87,101,L(O_)),(69,87,ORR()),(55,69,L(O_)),(41,55,IVO())):part(a+.6,b-.6,m,-.3)
    [box((.03,.05,.13),(1.14*cos(R(a)),-.3,1.14*sin(R(a))-.55),ORR(),0,(0,R(90-a),0)) for a in(12,26,130,143,156,169)]
    i=len(O);ext(rnd([(-.075,0),(.075,0),(.02,1.12),(-.02,1.12)],.015),.09,(0,0,0),L(R_),.02);group((0,R(12),0),(0,-.43,-.55),1,O[i:]);cyl(.25,.34,(0,-.36,-.55),ORR(),FX,.05);cyl(.13,.4,(0,-.37,-.55),NOI(),FX,.03);fin(4,-18)
JEUX=dict(**{'longueur-onde':cadran,'dessin-telephone':telephone},tournoi=lambda:(tournoi(),fin(4,-10)),bombe=bombe,menteur=menteur)
def haut(fn,dz=-1.35):fn();group((0,0,0),(0,0,dz))
def griffes():
    for k in(-1,0,1):tube([(k*.5+.25,-.02,1.0),(k*.5,-.1,0),(k*.5-.3,-.02,-1.0)],.1,ORR())
PASSE=dict(fantome=spectre,renard=lambda:haut(lambda:P.bete('#d2691e','#2a1208',.95,e=0)),fusee=fusee,ovni=lambda:(lathe([(.001,-.25),(.5,-.22),(1.2,0),(1.2,.06),(.6,.25),(.001,.3)],(0,0,0),ARG(),sub=2),sph(.5,(0,0,.28),L('#2a9a6a',.05),(1,1,.85)),tor(1.18,.05,(0,0,.03),ORR()),[sph(.09,(.85*cos(R(a)),.85*sin(R(a)),-.02),lum('#ffcf5a',3)) for a in range(0,360,40)],group((R(16),R(-10),0))),griffes=griffes,loup=lambda:haut(lambda:P.bete('#20222e','#ffd24a',.95)),lune=lambda:(sph(1,(0,0,0),lum('#f1d9a0',.6))),oeil=lambda:(sph(.8,(0,0,0),IVO(),(1.35,.6,.8)),cyl(.45,.1,(0,-.46,0),L(P_),FX,.03),sph(.22,(0,-.5,0),NOI(),(1,.4,1)),tor(.45,.04,(0,-.5,0),ORR(),FX),tor(1.0,.07,(0,0,0),ORR(),FX,)),dossier=lambda:(box((1.7,.12,2.0),(.05,.08,.05),IVO(),.03),box((1.8,.16,1.9),(0,-.06,-.1),mat('#c9903f'),.05),box((.7,.16,.25),(-.5,-.02,.95),mat('#c9903f'),.05),box((1.2,.05,.42),(0,-.17,-.1),L(R_),.03,(0,R(-10),0)),txt('SECRET',.3,.04,(0,-.21,-.1),IVO(),.005,(pi/2,R(0),0)),fin(0,-18)),espion=lambda:haut(lambda:undercover('#241a1e'),-1.75),empreinte=lambda:([tube([(r*.8*cos(R(a)),0,r*1.1*sin(R(a))-.1-(.5 if a in(-30,210) else 0)*r) for a in(-30,0,45,90,135,180,210)],.05,ORR()) for r in(.2,.45,.7,.95)],fin(0,-14)))
# Contours de photo : le milieu reste vide (rayon intérieur ~1)
def anneau(m,r=1.12,q=.07):tor(r,q,(0,0,0),m,FX)
def autour(n,fn,r=1.12,dec=0):
    for k in range(n):i=len(O);fn(k);group((0,2*pi*k/n+dec,0),(0,0,0),1,O[i:])
def flamme(k):lathe([(.001,.42),(.05,.3),(.13,.1),(.11,-.02),(.001,-.06)],(0,0,1.15),L(O_) if k%2 else L(J_),sub=2)
CONTOURS=dict(neon=lambda:(anneau(lum('#4fe08a',3),1.12,.045),anneau(ORR(),1.22,.035)),perles=lambda:autour(26,lambda k:sph(.125 if k%2 else .1,(0,0,1.14),IVO() if k%2 else ORR())),pions=lambda:autour(12,lambda k:sph(.17,(0,0,1.16),L((R_,J_,V_,B_,P_,O_)[k%6]))),radar=lambda:(anneau(L('#0e7a70'),1.14,.08),autour(36,lambda k:box((.025,.06,.12 if k%3==0 else .06),(0,-.08,1.14),ORR(),0)),sph(.09,(.95,-.1,.62),lum('#7fffe0',3))),ronces=lambda:(anneau(L('#1f6a3a'),1.12,.055),autour(18,lambda k:cyl(.05,.24,(0,0,1.26),L('#1f6a3a'),(0,R(25),0),0,r2=0)),autour(5,lambda k:sph(.12,(0,-.06,1.14),L(R_)))),oreilles=lambda:(anneau(mat('#5b6da6'),1.12,.1),anneau(ORR(),1.02,.025),[(ext(rnd([(-.3,0),(.3,0),(0,.62)],.08),.18,(s*.72,.02,.9),mat('#5b6da6'),.05),ext(rnd([(-.16,.06),(.16,.06),(0,.42)],.04),.1,(s*.72,-.08,.93),L('#e08a9a'),.02)) for s in(1,-1)]),lauriers=lambda:(anneau(ORR(),1.08,.03),autour(22,lambda k:[(sph(.15,(s*.1,0,1.17+s*.1),ORR(),(.38,.3,1.1)),setattr(O[-1],'rotation_euler',(0,R(55-s*25),0))) for s in(1,-1)])),flammes=lambda:(anneau(L(R_),1.1,.08),autour(22,flamme)),couronne=lambda:(anneau(ORR(),1.12,.08),anneau(L(B_),1.12,.05),ext([(-.45,0),(.45,0),(.55,.5),(.22,.25),(0,.6),(-.22,.25),(-.55,.5)],.16,(0,-.05,1.08),ORR(),.03),[sph(.075,(x,-.05,z),L(R_)) for x,z in((-.55,1.62),(0,1.72),(.55,1.62))]))
# Bandeaux de profil, 1200 x 400
def etoiles():
    import random;random.seed(3);[(etoile(random.uniform(.05,.22),(random.uniform(-5.5,5.5),random.uniform(-1,1),random.uniform(-1.8,1.8)),ORR() if k%3 else IVO(),.05,b=.012)) for k in range(46)];sph(.7,(3.6,.5,.5),lum('#f1d9a0',.7))
def foret():
    import random;random.seed(5)
    for k in range(17):i=len(O);sapin();group((0,0,0),(-5.6+k*.7,random.uniform(-.5,2.5),-.9+random.uniform(-.15,.1)),random.uniform(.8,1.25),O[i:])
def vagues():
    for k in range(7):tube([(-7+x*1.0,-k*.25,1.2-k*.5+.22*sin(x*1.25+k*.8)) for x in range(15)],.27,ORR() if k%3==1 else L('#8a5a14' if k%2 else '#c2811c'))
def confettis():
    import random;random.seed(8)
    for k in range(80):i=len(O);box((.3,.03,.12),(0,0,0),[L(R_),ORR(),L(B_),L(V_),L(P_),IVO()][k%6],.01);group((random.uniform(0,3),random.uniform(0,3),random.uniform(0,3)),(random.uniform(-5.7,5.7),random.uniform(-1,1),random.uniform(-1.8,1.8)),1,O[i:])
FONDSP=dict(etoiles=etoiles,foret=foret,vagues=vagues,confettis=confettis)
# ---- Vus de dessus : Bataille de tanks et voitures de la Course. Le nez est à droite.
TEINTES_T='ff4d5e 3f9bff 3ddc84 ffc93c b06bff ff8a2b ff6fc4 2fd9e6 ff5a3c ffb84d e8662a 2fc6f0 6f7dff 2b78e0 c43bff'.split()
TEINTES_C='ff4d5e 3d8bff ffc92e 3ddc6a a45cff ff8a2a ff6fc4 2fdce0'.split()
def vif(c):return L(ton('#'+c,1.12,.86))
def chassis(c):
    m=vif(c)
    for s in(1,-1):
        box((2.5,.58,.5),(0,s*.86,0),NOI(),.16);[box((.1,.6,.06),(-1.08+k*.24,s*.86,.25),mat('#3a3d46'),.02) for k in range(10)]
    box((2.3,1.5,.6),(0,0,.15),m,.2);box((1.5,1.1,.1),(-.12,0,.45),m,.05);[sph(.12,(1.02,s*.48,.4),lum('#fff0c0',2)) for s in(1,-1)];[box((.09,.5,.06),(-.98+.2*k,0,.46),NOI(),.01) for k in range(2)];tube([(1.14,-.62,.3),(1.17,0,.3),(1.14,.62,.3)],.04,ORR())
def tourelle(c):
    m=vif(c);cyl(.2,1.2,(1.0,0,.3),m,(0,pi/2,0),.03);cyl(.31,.42,(1.75,0,.3),m,(0,pi/2,0),.06);[tor(.24,.05,(x,0,.3),ORR(),(0,pi/2,0)) for x in(.75,1.5)];lathe([(.001,.75),(.3,.7),(.55,.5),(.67,.2),(.67,0),(.001,0)],(0,0,0),m,sub=2);tor(.66,.05,(0,0,.08),ORR());cyl(.24,.1,(-.12,.12,.74),m,bev=.03);tor(.24,.035,(-.12,.12,.78),ORR())
def voiture(c):
    m=vif(c)
    for x in(-.68,.85):
        for s in(1,-1):cyl(.32,.26,(x,s*.72,-.05),NOI(),FX,.06);cyl(.16,.3,(x,s*.72,-.05),ORR(),FX,.02)
    ext(rnd([(-1.25,-.7),(.4,-.7),(1.5,-.42),(1.5,.42),(.4,.7),(-1.25,.7)],.32),.5,(0,0,.12),m,.16,(0,0,0));ext(rnd([(-.62,-.5),(.66,-.42),(.66,.42),(-.62,.5)],.2),.5,(0,0,.42),L('#1b2036',.08),.14,(0,0,0));box((.66,.7,.1),(-.08,0,.69),m,.05);box((.24,1.36,.1),(-1.38,0,.42),m,.04);[sph(.11,(1.3,s*.4,.28),lum('#fff0c0',2)) for s in(1,-1)];[box((.05,.3,.05),(-1.27,s*.45,.36),lum('#ff5040',1.5),.01) for s in(1,-1)]
# Les blocs de l'arène : caméra penchée, le devant se voit un peu
def bloc(m,b=.12):box((2.98,3.3,1.3),(0,0,0),m,b)
def acier():bloc(mat('#7f8872'));box((2.2,2.45,.2),(0,0,.62),mat('#98a288'),.08);[sph(.11,(x,y,.67),ORR(),(1,1,.6)) for x in(-1.26,1.26) for y in(-1.42,1.42)]
def brique(g):
    import random;random.seed(g);box((2.9,3.2,1.1),(0,0,-.05),mat('#5a2430'),.08)
    for i in range(3):
        for k,(x,w) in enumerate(((-.72,1.42),(.76,1.34)) if i%2==0 else ((-1.12,.62),(0,1.42),(1.1,.66))):box((w,1.0,1.3),(x,1.08-i*1.08,random.uniform(-.03,.05)),L(random.choice(('#c8503f','#b8453c','#d45f45'))),.09)
def buisson():[sph(r,(x,y,z),L(c)) for x,y,z,r,c in((-.8,.75,.1,.95,'#23803e'),(.8,.7,.1,.95,'#2b9149'),(-.85,-.7,.1,.95,'#2b9149'),(.8,-.75,.1,.95,'#23803e'),(0,0,.5,1.05,'#33a354'))];[sph(.12,(x,y,z),ORR()) for x,y,z in((-.5,-.3,1.2),(.75,.35,1.05),(.2,.85,1.0))]
def mine():lathe([(.001,.42),(.5,.36),(.9,.12),(1.0,0),(.001,-.1)],(0,0,0),NOI(),sub=2);tor(.95,.09,(0,0,.02),ORR());[sph(.13,(.72*cos(R(a)),.72*sin(R(a)),.27),ORR()) for a in range(0,360,60)];tor(.42,.05,(0,0,.38),ORR())
def baseb(c):m=vif(c);cyl(1.35,.4,(0,0,-.2),NOI(),bev=.12);tor(1.3,.07,(0,0,0),ORR());lathe([(.001,1.0),(.45,.92),(.85,.6),(1.05,.15),(1.05,-.1),(.001,-.1)],(0,0,0),m,sub=2);tor(1.05,.05,(0,0,.1),ORR());etoile(.5,(0,0,0),IVO(),.12);O[-1].rotation_euler=(0,0,0);O[-1].location=(0,-.05,1.0)
def porte():bloc(mat('#d6a51f'));[ext([(x-.55,-1.3),(x-.1,-1.3),(x+.55,1.3),(x+.1,1.3)],.08,(0,0,.66),NOI(),.01,(0,0,0)) for x in(-.78,.0,.78)];box((2.98,3.3,1.2),(0,0,-.05),mat('#d6a51f'),.12)
def pastille(c,fn):cyl(1.25,.4,(0,0,0),L(c),FX,.12);tor(1.22,.08,(0,-.12,0),ORR(),FX);i=len(O);fn();group((0,0,0),(0,-.35,0),.62,O[i:])
def triple():[ (cyl(.2,.9,(x,0,z-.2),ORR(),bev=.04),lathe([(.001,.62),(.1,.5),(.2,.2),(.2,0),(.001,0)],(x,0,z+.24),IVO(),sub=2)) for x,z in((-.62,-.15),(0,.2),(.62,-.15))]
def ressort():tube([(-1.0,0,.75),(-.35,0,-.7),(.75,0,.45)],.15,IVO());ext([(1.15,.95),(.3,.75),(.95,.1)],.28,(0,0,0),IVO(),.04)
TANKS=dict(acier=acier,brique1=lambda:brique(1),brique2=lambda:brique(2),buisson=buisson,mine=mine,porte=porte,**{'base-'+c:(lambda c=c:baseb(c)) for c in('ff8a2b','3f9bff','c43bff','3ddc84')},**{'chassis-'+c:(lambda c=c:chassis(c)) for c in TEINTES_T},**{'tourelle-'+c:(lambda c=c:tourelle(c)) for c in TEINTES_T},
 triple=lambda:pastille(O_,triple),bouclier=lambda:pastille(B_,lambda:ext(rnd([(0,1.0),(.8,.72),(.75,-.1),(0,-1.05),(-.75,-.1),(-.8,.72)],.14),.3,(0,0,0),IVO(),.08)),turbo=lambda:pastille('#d9a016',lambda:eclair(IVO(),.85)),rebond=lambda:pastille(P_,ressort),reparation=lambda:pastille(V_,lambda:[box(s,(0,0,0),IVO(),.08) for s in((1.7,.34,.5),(.5,.34,1.7))]))
AUTOS={'auto-'+c:(lambda c=c:voiture(c)) for c in TEINTES_C}
DESSUS={}
for n in list(TANKS)+list(AUTOS):
    if n.split('-')[0] in('chassis','tourelle','auto','mine'):DESSUS[n]=(0,dict(chassis=3,tourelle=4.5,auto=3.2,mine=2.4)[n.split('-')[0]])   # penchant de la caméra, largeur vue
    elif n in('acier','brique1','brique2','porte') or n[:4]=='base' or n=='buisson':DESSUS[n]=(25,3.7 if n=='buisson' else 3.6)
def potion(c):   # une fiole ronde, bouchon de liège et collier d'or ; sans couleur : vide
    v=mat(c or '#aab4c8',.1,0,.8,.25);sph(.82,(0,0,-.42),v);cyl(.3,.75,(0,0,.52),v,bev=.03);tor(.31,.055,(0,0,.3),ORR());tor(.34,.06,(0,0,.88),ORR());cyl(.25,.36,(0,0,1.06),mat('#9a6a3c',.7),bev=.05);etoile(.3,(0,-.8,-.42),ORR(),.12) if c else 0;fin(4,0,8)
POTIONS={'potion-vie':lambda:potion('#35c46b'),'potion-mort':lambda:potion('#d1304a'),'potion-vide':lambda:potion(None)}
# Les réactions à envoyer pendant une partie : lisibles à 56 px, donc peu de détails et des traits épais
OMB=lambda:base_mat('#0e0f14',.35,0,0)   # noir plein, aussi dans le style verre
def masque(m,ruban):   # un masque de théâtre : bord doré, yeux et bouche découpés, rubans
    p=[(.001,.98),(.6,1.0),(.9,.88),(1.0,.5),(.95,-.1),(.74,-.7),(.38,-1.1),(.001,-1.2)]
    lathe(p,(0,0,0),m,mod=lambda x,y,z:(x,min(y,.12)*.42,z),sub=2)
    b=[(x*1.0,.02,z) for x,z in p[1:-1]];tube([(0,.02,.98)]+b+[(0,.02,-1.2)]+[(-x,y,z) for x,y,z in b[::-1]]+[(0,.02,.98)],.06,ORR())
    for s in(1,-1):tube([(s*.98,.05,.45),(s*1.22,.1,.25),(s*1.14,.1,-.2),(s*1.38,.1,-.6)],.075,ruban)
def plat(pts,m,x=0,z=0,y=-.37,d=.16,b=.03):ext([(x+a,z+c) for a,c in pts],d,(0,y,0),m,b)
def bouche(l,h,n=24):return [(l*cos(pi*k/n),-h*sin(pi*k/n)) for k in range(n+1)]   # demi-lune, plate en haut
def croissant(l,h,e,n=16):return [(l*cos(pi*k/n),h*sin(pi*k/n)) for k in range(n+1)]+[(-(l-e*.4)*cos(pi*k/n),(h-e)*sin(pi*k/n)) for k in range(1,n)]
def rire():
    masque(IVO(),L(R_));[(plat(croissant(.3,.34,.2),OMB(),s*.44,.2),tube([(s*.16,-.43,.66),(s*.44,-.43,.76),(s*.72,-.32,.62)],.05,ORR())) for s in(1,-1)]
    plat([(.7*cos(pi*k/20),.2*cos(pi*k/20)**2-.7*sin(pi*k/20)) for k in range(21)]+[(-.7+1.4*k/12,.2*(-1+k/6)**2) for k in range(1,12)],OMB(),0,-.36);fin(4,-18,-8)
def choc():
    masque(L('#2f6fd0'),ORR())
    for s in(1,-1):plat(ovale(.22,.27),OMB(),s*.42,.26);tube([(s*.18,-.43,.72),(s*.44,-.42,.84),(s*.7,-.32,.66)],.055,ORR())
    plat(ovale(.27,.38),OMB(),0,-.52);tube([(.3*cos(2*pi*k/24),-.44,-.52+.41*sin(2*pi*k/24)) for k in range(25)],.045,ORR());fin(4,16,7)
def tomate():
    m=L(R_);flaque=L('#e2452f',.15)
    lathe([(.001,.55),(.3,.6),(.72,.5),(1.0,.12),(1.02,-.25),(.8,-.55),(.001,-.62)],(0,0,.05),m,mod=lambda x,y,z:(x*(1+.05*cos(5*math.atan2(y,x))),y*(1+.05*cos(5*math.atan2(y,x))),z-.1*x),sub=2)
    [sph(r,(x,y,-.6),flaque,(1,1,.3)) for x,y,r in((0,-.3,1.0),(-.95,-.35,.42),(.95,-.25,.5),(.45,-.95,.42),(-.45,-.95,.36))];[sph(r,(x,-.6,z),flaque) for x,z,r in((1.35,.1,.13),(-1.32,.2,.15),(-1.12,.62,.09))]
    v=L('#2f9a45')
    for k in range(5):a=2*pi*k/5+.3;tube([(0,0,.68),(.3*cos(a),.3*sin(a),.74),(.62*cos(a),.62*sin(a),.6)],.085,v)
    tube([(0,0,.62),(.03,0,.85),(.14,0,1.0)],.08,v);group((0,R(-10),0))
def crane():
    m=IVO();sph(1.0,(0,.05,.3),m,(1,.85,.92));box((1.05,.8,.75),(0,-.12,-.6),m,.2)
    sph(.33,(-.4,-.68,.2),OMB(),(1,.5,1.1));sph(.25,(.42,-.7,.18),OMB(),(1,.5,1))
    [sph(.09,(s*.07,-.83,-.14),OMB(),(.8,.6,1.4)) for s in(1,-1)]
    box((.8,.12,.3),(0,-.5,-.62),OMB(),.05);[box((.17,.12,.17),(x,-.55,-.54),IVO(),.035) for x in(-.27,-.07)];box((.17,.12,.17),(.27,-.55,-.54),ORR(),.035);sph(.2,(.1,-.62,-.86),L(R_),(.85,.55,1.35));fin(4,-16,-9)
def coeurr():k=1.12;ext([(k*sin(t)**3,k*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16) for t in[2*pi*i/72 for i in range(72)] if abs(t-pi)>.5],.62,(0,0,0),L('#e02a3c'),.07);group((R(4),0,R(-20)))   # pointe arrondie
REACTIONS={'r-rire':rire,'r-choc':choc,'r-bravo':lambda:(coupe(),fin(6,-14,0,1.08)),'r-coeur':coeurr,'r-tomate':tomate,'r-crane':crane}
LISTES=dict(reactions=REACTIONS,potions=POTIONS,tanks=TANKS,autos=AUTOS,fonds=FONDSP,fugitif=FUGITIF,course=COURSE,themes=THEMES,rafale=RAFALE,jeux=JEUX,passe=PASSE,contours=CONTOURS)
def rendre(liste,nom,t,sp):
    O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=12 if ST_=='verre' else 6;S.cycles.transmission_bounces=10;S.cycles.caustics_refractive=False;S.cycles.caustics_reflective=False;S.cycles.sample_clamp_indirect=6
    S.render.resolution_x=t;S.render.resolution_y=t//3 if liste=='fonds' else t;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=-.15;S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;f=w.node_tree.nodes['Background'].inputs;f[0].default_value=lin('#dfe6f5');f[1].default_value=dict(laque=.16,verre=.75,matiere=.3)[ST_]
    LISTES[liste][nom]()
    if ST_!='verre':aretes()
    def area(l,sx,sy,e,c='#ffffff'):
        q=bpy.data.lights.new('a','AREA');q.shape='RECTANGLE';q.energy=e;q.size=sx;q.size_y=sy;q.color=lin(c)[:3];o=bpy.data.objects.new('a',q);S.collection.objects.link(o);o.location=l;o.rotation_euler=(-Vector(l)).to_track_quat('-Z','Y').to_euler()
    area((-3.6,-2,1.6),1.0,4.6,360,'#fff0dc');area((3.8,-1.2,1.4),.6,4.6,260,'#cfdcff');area((0,-1.4,4.4),3,1.6,330,'#fff6ea');area((1.8,3,2.6),1.4,2.2,260,'#ffd9a0');area((-1.2,-6,2),4.5,2.6,200,'#fff6ea')
    c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;h=0 if liste=='contours' else 2.6;q.location=(0,-10,h);c.type='ORTHO';c.ortho_scale=11.4 if liste=='fonds' else 3.6 if liste=='contours' else 3.9;q.rotation_euler=(-Vector(q.location)).to_track_quat('-Z','Y').to_euler()
    if nom in DESSUS and liste in('tanks','autos'):   # lumière du haut, la même quel que soit le sens de la pièce
        a,l=DESSUS[nom];q.location=(0,-12*sin(R(a)),12*cos(R(a)));q.rotation_euler=(R(a),0,0);c.ortho_scale=l
        for x in [x for x in bpy.data.objects if x.type=='LIGHT']:bpy.data.objects.remove(x)
        area((-1.5,5,6),4,2,460,'#fff6ea');area((-5,2,3.5),4,1,240,'#fff0dc');area((5,-2,3.5),4,1,200,'#cfdcff');area((0,-5,3),4,1.5,220,'#fff6ea')
    S.render.filepath=A.W+'out/%s/petits/%s/%s.png'%(ST_,liste,nom);bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    if ARGS[1]=='photos':   # python petits.py photos 690 1495 48 bombe menteur
        Q.JEUX['photos']=dict(bombe=(lambda:haut(bombe,1.5),'#8a3412'),menteur=(lambda:(menteur(),group((0,0,0),(.32,0,1.5),.8)),'#4d2a6e'),**{'longueur-onde':(lambda:(cadran(),group((0,0,0),(0,0,1.5),.9)),'#74205f'),'dessin-telephone':(lambda:(telephone(),group((0,0,0),(0,0,1.55),.8)),'#8a3565')},tournoi=(lambda:(tournoi(),group((0,0,R(-14)),(0,0,1.62),1.22)),'#2138a8'))
        for n in ARGS[5:]:Q.rendre('photos',n,*map(int,ARGS[2:5]))
        sys.exit()
    for n in ARGS[4:] or LISTES[ARGS[1]]:
        try:rendre(ARGS[1],n,int(ARGS[2]),int(ARGS[3]))
        except Exception:
            import traceback;print('RATE',n);traceback.print_exc()
