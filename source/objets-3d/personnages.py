# Les personnages des rôles, en figurines 3D : même atelier que studio.py (mêmes matières, mêmes lumières).
#   python personnages.py loup-garou 400 520 48 [rôles]     -> out/loup-garou/<rôle>.png, sur le fond du camp
#   python personnages.py undercover 360 360 48 [rôles]     -> out/undercover/<rôle>.png, sans fond
#   python personnages.py objets 360 360 48 [jeux]          -> out/objets/<jeu>.png, l'objet du jeu sans fond
from studio import *
import studio as A
V='#23406d';L='#6a1a20';S='#6f4a12'  # fonds : village, loups, solitaires
OR,FER,NOIR,IVO=BR,ST,BK,IV
def corps(c,x=0,y=0,k=1,rough=.42):
    m=mat(c,rough,0,.3);lathe([(.001,0),(.5,0),(.6,.03),(.62,.1),(.6,.2),(.5,.45),(.38,.75),(.27,1.0),(.2,1.15),(.001,1.2)],(x,y,0),m,sub=2);O[-1].scale=(k,)*3;return m
def tete(p='#efc39c',x=0,y=0,k=1,yeux='#0d0d10',e=0,gros=1,bouche=None):
    m=mat(p,.45,0,.15);sph(.42*k,(x,y,1.55*k),m);n=mat(yeux,.15,0,.6,e)
    for s in(1,-1):sph(.052*k*gros,(x+s*.15*k,y-.39*k,1.57*k),n,(1,.6,1.3))
    if bouche:arc(bouche,x,y,k)
    return m
def arc(c='#7a2b22',x=0,y=0,k=1):tube([(x-.09*k,y-.405*k,1.43*k),(x,y-.42*k,1.395*k),(x+.09*k,y-.405*k,1.43*k)],.014*k,mat(c,.5))
def col(c,z=1.16,R1=.23,r=.055):tor(R1,r,(0,0,z),c if not isinstance(c,str) else mat(c,.5))
def cheveux(c,long=0,x=0,y=0,k=1):
    m=mat(c,.55);sph(.445*k,(x,y+.07*k,1.63*k),m)
    if long:sph(.42*k,(x,y+.17*k,1.36*k),m,(1.08,.7,1.15))
    return m
def bord(c,z=1.82,R1=.72,r0=.36,h=.42,pointe=None,x=0):
    m=mat(c,.7) if isinstance(c,str) else c
    top=[(.001,h),(r0*.75,h),(r0*.95,h*.88)] if pointe is None else [(.001,pointe),(.05,pointe-.04),(r0*.5,pointe*.42)]
    lathe(top+[(r0,h*.3 if pointe is None else .12),(r0+.03,.03),(r0+.08,0),(R1*.85,-.01),(R1,0.02)],(x,0,z),m,solid=.04,sub=2);return m
def capuche(c):
    m=mat(c,.6);lathe([(.001,.56),(.12,.53),(.3,.42),(.44,.2),(.5,0),(.47,-.25),(.36,-.42)],(0,.13,1.6),m,mod=lambda x,y,z:(x,y+(max(0,z-.3)*.7),z-.55*max(0,-y-.2)*(1 if z<.2 else 0)),sub=2);return m
def baton(c,x=.78,h=1.9,r=.035,y=-.1):cyl(r,h,(x,y,h/2),mat(c,.55),bev=.01)
def aile(c='#f7f3ea'):
    m=mat(c,.6);P=rnd([(.12,.0),(.45,.55),(1.0,.8),(.98,.45),(.86,.36),(.86,.12),(.7,.07),(.66,-.16),(.45,-.16),(.3,-.3)],.09)
    for s in(1,-1):ext([(s*x,y) for x,y in P][::s],.09,(0,.3,.95),m,.035)
def coeur(k,l,c='#d1203f',d=.18,r=FX):
    P=[(k*16*sin(t)**3/16,k*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16) for t in[2*pi*i/60 for i in range(60)]];ext(P,d,l,mat(c,.25,0,.6),.06*min(1,k*2),r)
def fiole(x,c,z=0,y=-.55):
    g=mat(c,.12,0,.8,.25);sph(.19,(x,y,z+.19),g);cyl(.07,.2,(x,y,z+.42),g,bev=.01);cyl(.06,.09,(x,y,z+.55),mat('#9a6a3c',.7),bev=.015)
def epee(x,y=-.35,z=.2,rot=(0,0,0)):
    n=len(O);ext([(-.07,1.0),(.07,1.0),(.07,.14),(0,0),(-.07,.14)],.04,(0,0,0),FER(),.012);box((.42,.09,.07),(0,0,1.03),OR(),.03);cyl(.045,.26,(0,0,1.18),mat('#5a1a1a',.6),bev=.01);sph(.075,(0,0,1.34),OR());return group(rot,(x,y,z),1,O[n:])
def maillet(x=.55,y=-.55,z=.55):
    n=len(O);w=mat('#8a5226',.45,0,.3);cyl(.13,.42,(0,0,.5),w,(0,pi/2,0),.03);cyl(.04,.6,(0,0,.2),w,bev=.01)
    for s in(1,-1):cyl(.137,.04,(s*.13,0,.5),OR(),(0,pi/2,0),.01)
    group((0,R(28),R(-15)),(x,y,z-.2),1,O[n:])
def perruque():
    m=mat('#f2eee6',.75)
    for a in range(-20,201,22):
        for y,q in((-.12,.44),(.14,.47)):sph(.14,(q*cos(R(a)),y,1.62+q*sin(R(a))*.92),m)
    for s in(1,-1):
        for z in(1.36,1.18):sph(.13,(s*.4,-.05,z),m)
    sph(.42,(0,.12,1.65),m)
def grelots(a,b):
    for k,(x,z,c) in enumerate(((-.62,1.95,a),(.62,1.95,b),(0,2.32,OR()))):
        if k<2:tube([(x*.35,.05,1.8),(x*.75,.0,2.12),(x,-.03,z)],.13,c);sph(.09,(x*1.05,-.03,z-.12),OR())
    sph(.45,(-.02,.07,1.66),a);tube([(0,.05,1.95),(.05,.0,2.2),(0.12,-.05,2.3)],.13,b);sph(.09,(.14,-.05,2.42),OR())
def moustache(c='#2a1a12'):
    m=mat(c,.6)
    for s in(1,-1):tube([(0,-.43,1.44),(s*.09,-.43,1.42),(s*.2,-.38,1.47)],.035,m)
def couche(c):
    for z,r in((.3,.585),(.52,.475),(.74,.385),(.95,.295)):tor(r,.045,(0,0,z),c)
# ---- Bêtes : la tête à facettes de l'accueil du jeu
def bete(c,yeux='#ffc04a',k=.9,rot=(0,0,0),loc=(0,0,0),lune=False,e=5):
    g=O[:];O.clear();loup(c);b=O[:]
    if not lune:bpy.data.objects.remove(O.pop(),do_unlink=True);b=O[:]
    for o in b:
        for m in(o.data.materials if o.type!='EMPTY' else()):
            i=m.node_tree.nodes['Principled BSDF'].inputs
            if i['Emission Strength'].default_value==5:i['Emission Color'].default_value=i['Base Color'].default_value=lin(yeux);i['Emission Strength'].default_value=e
    bpy.ops.object.empty_add(location=(0,0,0));q=cur()
    for o in b:
        if o.parent is None:o.parent=q
    q.rotation_euler=rot;q.location=loc;q.scale=(k,)*3;O[:0]=g;O.append(q);return q
# ---- Loup-garou
def villageois():corps('#4f7a4b');col('#e8d9b8');tete(bouche='#7a2b22');cheveux('#6b3f22');bord('#d9ae5c',1.8);cyl(.385,.09,(0,0,1.87),mat('#a33b32',.6),bev=.02)
def voyante():corps('#6a2f8f');col(OR());tete('#c98a62',bouche='#5c1f2a');cheveux('#8a2f78',1);tor(.43,.04,(0,.02,1.76),OR(),(R(-12),0,0));sph(.06,(0,-.42,1.86),mat('#4fd0e0',.1,0,1,.4));cyl(.2,.12,(0,-.7,.08),OR(),bev=.03);sph(.3,(0,-.7,.42),mat('#b9a2ff',.05,0,1,.7))
def sorciere():corps('#2d2440');col('#5f8f3a');tete('#a9c778',bouche='#3c4a1c');cheveux('#c2561f',1);bord('#2a2238',1.8,.78,.37,pointe=.84);cyl(.39,.1,(0,0,1.88),mat('#c2561f',.5),bev=.02);fiole(-.62,'#35c46b');fiole(.62,'#d1304a')
def chasseur():corps('#6b4326');col('#c23b32');tete('#e0a67c');cheveux('#7d4420');sph(.36,(0,-.09,1.36),mat('#7d4420',.8),(1,.95,.8));bord('#3f5a34',1.82,.62);tube([(.3,-.1,1.95),(.45,-.05,2.25),(.62,.05,2.42)],.045,mat('#c23b32',.6));n=len(O);cyl(.045,1.2,(0,0,1.3),FER(),bev=.01);box((.12,.1,.85),(0,0,.42),mat('#7a4524',.45),.04);group((0,R(6),0),(.62,-.35,.0),1,O[n:])
def garde():corps('#5c6f91');tete('#c98d63');sph(.47,(0,.06,1.66),FER(),(1,1,.95));tor(.45,.045,(0,-.01,1.72),OR(),(R(-8),0,0));tube([(0,-.15,2.1),(0,.15,2.38),(0,.5,2.2)],.1,mat('#c22f35',.7));P=rnd([(-.4,.42),(.4,.42),(.38,-.1),(0,-.52),(-.38,-.1)],.12);ext(P,.12,(-.42,-.72,.62),mat('#2a55a5',.3,0,.5),.04);ext([((.2 if k%2==0 else .085)*sin(pi*k/5),(.2 if k%2==0 else .085)*cos(pi*k/5)) for k in range(10)],.08,(-.42,-.81,.64),OR(),.02);baton('#7a4a2a',.72,2.0);cyl(.09,.3,(.72,-.1,2.12),FER(),r2=0,bev=0)
def cupidon():aile();corps('#e58aa0');tete('#f7cdb0',bouche='#a3303f');m=mat('#e2b048',.5);[sph(.17,(.4*cos(R(a)),-.05+.1*sin(R(a*3)),1.68+.36*sin(R(a))),m) for a in range(-10,191,25)];sph(.42,(0,.1,1.66),m);coeur(.36,(0,-.7,.62));tube([(-.75,-.72,.42),(0,-.78,.62),(.75,-.72,.84)],.028,OR())
def fille():corps('#b3262d');tete('#f7cdb0',gros=1.35,bouche='#a3303f');cheveux('#8a4a24');capuche('#b3262d');sph(.055,(0,-.27,1.12),OR());n=len(O);tor(.24,.03,(0,0,.32),mat('#a5713a',.7),FX);lathe([(.001,0),(.2,0),(.26,.14),(.28,.28)],(0,0,0),mat('#a5713a',.75),solid=.03);group((0,0,R(15)),(.62,-.45,0),1,O[n:])
def ancien():corps('#6a5a48');tete('#e6b894');m=mat('#efece4',.8);lathe([(.001,-.62),(.1,-.5),(.27,-.12),(.36,.12),(.3,.2),(.001,.22)],(0,-.14,1.33),m,sub=2);[sph(.14,(s*.4,.05,1.58),m) for s in(1,-1)];[sph(.055,(s*.15,-.38,1.7),m,(1.7,.7,.7)) for s in(1,-1)];moustache('#f7f4ee');tube([(.7,-.3,0),(.7,-.3,1.25),(.62,-.3,1.42),(.46,-.3,1.4),(.44,-.3,1.28)],.045,mat('#7a4a2a',.5))
def idiot():corps('#2f8f7c');tete('#f0c39a',gros=1.2,bouche='#7a2b22');a=mat('#c93a56',.5);b=mat('#e0a22c',.5);grelots(a,b);[sph(.11,(.36*cos(R(k)),.36*sin(R(k)),1.1),a if k%72 else b) for k in range(0,360,36)]
def oiseau(c,bec,yeux='#ffc04a'):
    m=corps(c);tete(c,yeux=yeux,e=1);cyl(.15,.55,(0,-.56,1.42),mat(bec,.35,0,.4),(R(128),0,0),.02,r2=.01)
    for s in(1,-1):ext(rnd([(0,.45),(s*.32,.2),(s*.42,-.45),(s*.2,-.32),(s*.05,-.5)][::s],.08),.1,(s*.36,-.05,.75),m,.04)
    return m
def corbeau():m=oiseau('#1b1c26','#e0a22c','#f4e9c8');[tube([(x,.05,1.92),(x*1.6,.12,2.12),(x*2.4,.25,2.2)],.05,m) for x in(-.08,0.01,.1)]
def renard():bete('#d2691e','#2a1208',.78,(0,0,R(4)),(0,0,.16),e=0)
def ours():
    m=corps('#6b4428');h=mat('#6b4428',.6);sph(.46,(0,0,1.56),h)
    for s in(1,-1):sph(.16,(s*.36,.02,1.92),h);sph(.09,(s*.36,-.11,1.93),mat('#c79a6c',.7));sph(.05,(s*.17,-.42,1.66),NOIR())
    sph(.21,(0,-.36,1.44),mat('#c79a6c',.6),(1.1,.9,.8));sph(.075,(0,-.54,1.51),NOIR(),(1.2,.8,.8));cyl(.2,.24,(0,0,2.1),mat('#b3262d',.5),bev=.03,r2=.15);sph(.04,(0,0,2.24),OR());col('#b3262d')
def loupe(x=.55,z=1.0):tor(.25,.045,(x,-.6,z),OR(),FX);cyl(.23,.02,(x,-.6,z),mat('#cfe6f2',.05,0,1),FX,0);cyl(.045,.45,(x+.2,-.6,z-.4),mat('#5a2f18',.4),(0,R(-27),0),.015)
def detective():corps('#8a6a44');col('#4a3520',1.13,.26,.09);tete();cheveux('#3a2418');moustache();bord('#7a5a38',1.8,.66);cyl(.385,.1,(0,0,1.88),mat('#2f2218',.5),bev=.02);loupe()
def trappeur():corps('#7a4a2a');col('#d8c3a0',1.12,.27,.1);tete('#d69a70');sph(.33,(0,-.12,1.35),mat('#4a2a18',.85),(1.05,.9,.75));f=mat('#6a4a34',.95);lathe([(.001,.34),(.3,.33),(.45,.22),(.48,0),(.46,-.08)],(0,.02,1.78),f,sub=2);tube([(.4,.2,1.8),(.62,.1,1.5),(.6,0,1.15)],.09,f);a=FER();tor(.36,.035,(-.35,-.7,.06),a);[cyl(.05,.2,(-.35+.36*cos(R(k)),-.7+.36*sin(R(k)),.16),a,bev=0,r2=0) for k in range(0,360,40)];cyl(.12,.04,(-.35,-.7,.05),OR(),bev=.01)
def pretre():corps('#1d1d24');cyl(.24,.1,(0,0,1.15),IVO(),bev=.02);tete();cheveux('#8a8378');box((.07,.05,.42),(0,-.52,.66),OR(),.015);box((.26,.05,.07),(0,-.515,.74),OR(),.015);fiole(.62,'#8fd0f0')
def chevalier():corps('#6a6f78',rough=.3);m=mat('#a08a78',.4,.8);sph(.46,(0,0,1.56),m,(1,1,1.08));box((.62,.2,.07),(0,-.42,1.6),mat('#0b0b0e',.6),.02);box((.05,.1,.5),(0,-.45,1.5),mat('#a5552a',.6,.6),.02);tor(.45,.035,(0,0,1.35),mat('#a5552a',.6,.6));tube([(0,0,2.05),(0,.15,2.3),(0,.45,2.2)],.09,mat('#a33b32',.7));epee(.72,-.35,.05)
def juge():corps('#1f1f27');box((.2,.06,.3),(0,-.3,1.02),IVO(),.03);tete();perruque();maillet()
def dictateur():corps('#4d5638');tete('#e6b088');cheveux('#1d1512');moustache('#1d1512');m=mat('#3a4228',.55);lathe([(.001,.3),(.45,.3),(.56,.24),(.5,.12),(.42,.05),(.42,-.03)],(0,.02,1.86),m,sub=2);lathe([(.38,0),(.5,-.02),(.62,-.07)],(0,-.12,1.85),NOIR(),mod=lambda x,y,z:(x,min(y,.05),z),solid=.03);sph(.08,(0,-.5,2.02),OR(),(1,.5,1));[sph(.13,(s*.3,0,1.05),OR(),(1.3,1,.5)) for s in(1,-1)];[cyl(.055,.04,(x,-.5,.72),c,FX,.01) for x,c in((-.16,OR()),(0,FER()),(.16,mat('#b3262d',.4)))]
def bouc():
    corps('#8b7a66');w=mat('#efe8da',.65);sph(.4,(0,0,1.56),w,(.95,1,1.1));sph(.2,(0,-.32,1.38),w,(1,.9,.9));h=mat('#6b5138',.5)
    for s in(1,-1):tube([(s*.16,0,1.92),(s*.32,.12,2.25),(s*.6,.15,2.2),(s*.68,.05,1.92)],.075,h);sph(.05,(s*.18,-.36,1.66),NOIR());sph(.13,(s*.46,.02,1.62),w,(1.4,.6,.6))
    cyl(.1,.32,(0,-.36,1.1),w,(pi,0,0),.02,r2=.0);sph(.05,(0,-.5,1.42),mat('#c98a80',.5),(1.4,.6,.7));col('#a33b32')
def petit(c,x,y,k,cap,long,noeud=None):
    corps(c,x,y,k);tete('#f3c6a4',x,y,k,bouche='#a3303f');cheveux(cap,long,x,y,k)
    if noeud:
        for s in(1,-1):sph(.12*k,(x+s*.13*k,y-.1*k,2.08*k),mat(noeud,.4),(1.2,.6,.8))
def soeur():petit('#c2557a',-.42,.05,.92,'#7d4420',1,'#f0e2e6');petit('#c2557a',.42,-.05,.92,'#7d4420',1,'#f0e2e6')
def frere():petit('#2f6db5',-.58,.15,.8,'#4a2e1c',0);petit('#2f6db5',.58,.15,.8,'#4a2e1c',0);petit('#2f6db5',0,-.3,.88,'#4a2e1c',0)
def sauvage():
    corps('#7a5a30');tete('#c08a5c',gros=1.2);h=mat('#3a2416',.8);sph(.44,(0,.08,1.63),h);g=mat('#4f8a3c',.5)
    for a in range(-20,201,24):cyl(.13,.34,(.46*cos(R(a)),.1,1.66+.44*sin(R(a))),h,(0,R(90-a),0),.02,r2=.0)
    for x in(-.3,-.15,0,.15,.3):sph(.1,(x,-.4+abs(x)*.5,1.84),g,(.8,.4,1.2))
    baton('#7a4a2a',.72,2.0);cyl(.1,.32,(.72,-.1,2.1),mat('#8d9096',.6),bev=0,r2=0)
def chien():bete('#a8794a','#5fb8ff',.74,(0,0,R(4)),(0,0,.3),e=2);tor(.58,.06,(.1,.24,.84),mat('#b3262d',.4),(R(14),R(-4),0));cyl(.13,.04,(-.1,-.4,.58),OR(),FX,.01)
def loupg():bete('#5b6da6','#ffc04a',.78,loc=(0,0,.16))
def noir():bete('#20222e','#ff3b30',.78,loc=(0,0,.16))
def grand():
    bete('#7a3b2a','#ffd24a',.9,loc=(0,0,.0));d=IVO();a=R(-26)
    for s in(1,-1):   # deux crocs sous les babines
        x,y,z=s*.21,-1.17,-.4;cyl(.05,.3,(.9*(x*cos(a)-y*sin(a)),.9*(x*sin(a)+y*cos(a)+.1),.9*(1.62+z-.09)),d,(pi,0,0),0,r2=0)
def louvoyant():bete('#6b55a5','#d8b8ff',.7,loc=(-.05,0,.52));cyl(.2,.12,(.38,-.75,.06),OR(),bev=.03);sph(.27,(.38,-.75,.36),mat('#b9a2ff',.05,0,1,.7))
def louveteau():bete('#97a3c8','#ffd27a',.62,loc=(0,0,.0));
def hurleur():sph(.95,(.35,2.2,1.75),mat('#f1d9a0',.8,0,0,.6));bete('#4a68a0','#ffe08a',.8,(R(-38),0,R(-14)),(0,.1,.35))
def blancl():bete('#e4e6ee','#59b8ff',.78,loc=(0,0,.16))
def ange():aile();corps('#f1ede2');col(OR());tete('#f3c6a4',bouche='#a3303f');cheveux('#d9b45c',1);tor(.33,.04,(0,.05,2.28),mat('#ffd98a',.2,.6,0,.7),(R(12),0,0))
def flute():
    corps('#3c7a4a');col('#c23b32');tete('#f0c39a');cheveux('#b0602a');bord('#3c7a4a',1.82,.6,.36,pointe=.6);tube([(.28,-.1,1.95),(.5,0,2.25),(.75,.1,2.3)],.05,mat('#e0a22c',.6))
    n=len(O);cyl(.05,1.15,(0,0,0),OR(),(0,pi/2,0),.01);[sph(.025,(x,-.045,.0),NOIR()) for x in(-.1,.05,.2,.35)];group((0,R(22),R(14)),(.42,-.55,1.28),1,O[n:])
def assassin():corps('#17171d');tete('#c9a184',yeux='#e0201a',e=1);capuche('#17171d');box((.7,.12,.24),(0,-.38,1.4),mat('#7c1c1c',.7),.05);epee(-.66,-.45,.35,(0,R(-14),0))
def pyromane():
    corps('#4a2a22');tete('#f0b88c',gros=1.15,bouche='#7a2b22');a=mat('#f0661e',.4,0,.2,.35);b=mat('#ffc02e',.4,0,0,.7)
    for x,h,m in((-.36,.4,a),(-.2,.62,a),(0,.8,b),(.2,.66,a),(.36,.42,a)):cyl(.2,h,(x,.05,1.86+h/2-abs(x)*.35),m,(0,R(x*45),0),.03,r2=.01)
    sph(.43,(0,.09,1.64),a);cyl(.04,1.0,(.7,-.4,.55),mat('#e2c79a',.6),bev=.01);sph(.1,(.7,-.4,1.08),mat('#a3262d',.5));lathe([(.001,.5),(.05,.36),(.15,.14),(.13,.02),(.001,-.04)],(.7,-.4,1.12),mat('#ffb02e',.4,0,0,2.2),sub=2)
def mercenaire():
    corps('#4b4038');tete('#c98e68');cheveux('#1d1310');b=mat('#b3262d',.6);tor(.42,.075,(0,.02,1.78),b,(R(-8),0,0));sph(.12,(.44,.1,1.76),b);sph(.1,(-.15,-.37,1.57),NOIR(),(1,.5,1));tube([(-.42,-.05,1.72),(-.15,-.4,1.62),(.3,-.33,1.42)],.018,NOIR());a=IVO()
    for r,c,y in((.34,mat('#c4304b',.4),0),(.25,a,.02),(.16,mat('#c4304b',.4),.04),(.07,OR(),.06)):cyl(r,.06,(.52,-.62-y,.5),c,FX,.015)
# ---- Undercover
def civil():corps('#2f7de1');tete('#2f7de1',bouche='#0d0d10')
def under():
    corps('#1c1a20');tete('#e3b592');col('#1c1a20',1.14,.3,.12);g=O[:];O.clear();undercover('#1b1b1f');e=O[-1];O[:0]=g;e.scale=(.64,)*3;e.location=(0,-.02,.86);e.rotation_euler=(R(-2),R(4),R(-8))
def blanc():corps('#eceaf0');m=mat('#eceaf0',.4,0,.3);sph(.42,(0,0,1.55),m);txt('?',.62,.1,(0,-.43,1.55),mat('#2a2a33',.3),.02)
def ujuge():corps('#c98a1c');tete('#f0c39a');perruque();maillet()
def fantome():
    m=mat('#bfeee6',.3,0,.5,.12);lathe([(.001,1.95),(.2,1.92),(.42,1.75),(.53,1.45),(.55,1.0),(.6,.5),(.68,.12),(.66,0),(.5,.1)],(0,0,.1),m,mod=lambda x,y,z:(x,y,z+(.12*sin(6*math.atan2(y,x))*max(0,1-z/.5))),sub=2)
    for s in(1,-1):sph(.085,(s*.18,-.5,1.52),NOIR(),(1,.5,1.4))
    sph(.08,(0,-.54,1.25),NOIR(),(1,.5,1.3))
def vengeur():corps('#a3221f');tete('#e6b088');m=mat('#17171d',.6);sph(.445,(0,.05,1.6),m);box((.6,.1,.17),(0,-.375,1.58),mat('#e6b088',.5),.05);[sph(.05,(s*.15,-.43,1.58),NOIR(),(1,.6,1.2)) for s in(1,-1)];tor(.435,.05,(0,.01,1.76),mat('#c22f35',.5),(R(-6),0,0));tube([(.35,.2,1.75),(.65,.2,1.85),(.85,.15,1.65)],.05,mat('#c22f35',.5));epee(-.66,-.4,.3,(0,R(-12),0))
def mime():corps('#f1f1f4');couche(mat('#17171d',.5));tete('#f7f5f2',bouche='#b3262d');[sph(.07,(s*.25,-.33,1.43),mat('#e0788a',.6),(1,.4,1)) for s in(1,-1)];lathe([(.001,.2),(.3,.19),(.5,.1),(.48,0),(.38,-.05)],(.06,.03,1.88),mat('#b3262d',.8),sub=2);sph(.04,(.06,.03,2.1),mat('#b3262d',.8))
def amoureux():petit('#c9486a',-.42,0,.9,'#7d4420',1);petit('#8a2f55',.42,0,.9,'#2a1a14',0);coeur(.24,(0,-.35,2.02))
def bouffon():corps('#4a9a4a');tete('#f0c39a',gros=1.15,bouche='#7a2b22');a=mat('#6a3ab0',.5);b=mat('#4a9a4a',.5);grelots(a,b);[sph(.11,(.36*cos(R(k)),.36*sin(R(k)),1.1),a if k%72 else b) for k in range(0,360,36)]
JEUX={'loup-garou':{**{k:(globals()[k],V) for k in'villageois voyante sorciere chasseur garde cupidon fille ancien idiot corbeau renard ours detective trappeur pretre chevalier juge dictateur bouc soeur frere sauvage chien'.split()},
  **{k:(f,L) for k,f in dict(loup=loupg,noir=noir,grand=grand,louvoyant=louvoyant,louveteau=louveteau,hurleur=hurleur).items()},**{k:(f,S) for k,f in dict(blanc=blancl,ange=ange,flute=flute,assassin=assassin,pyromane=pyromane,mercenaire=mercenaire).items()}},
 'undercover':{k:(f,None) for k,f in dict(civil=civil,undercover=under,blanc=blanc,juge=ujuge,fantome=fantome,vengeur=vengeur,mime=mime,amoureux=amoureux,bouffon=bouffon).items()},
 'objets':{n:((lambda f=f,c=c:f(c)),None) for n,f,_,c in G}}
def rendre(jeu,nom,fn,bg,w,h,sp):
    O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=w;S.render.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;f=wd.node_tree.nodes['Background'].inputs;f[0].default_value=lin('#dfe6f5');f[1].default_value=.22 if bg else .5
    fn()
    if bg:
        n=16;P=[(-14,0)]+[(3+3*sin(pi/2*k/n),3-3*cos(pi/2*k/n)) for k in range(n+1)]+[(6,14)];me=bpy.data.meshes.new('f');me.from_pydata([(x,y,z) for y,z in P for x in(-14,14)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)]);o=bpy.data.objects.new('f',me);S.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=True
        m=mat(bg,.8);m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.15;me.materials.append(m)
    else:S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    def area(l,t,s,e,c='#ffffff'):
        q=bpy.data.lights.new('a','AREA');q.energy=e;q.size=s;q.color=lin(c)[:3];o=bpy.data.objects.new('a',q);S.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
    area((-3.6,-3.2,5.6),(0,0,1.2),2.4,560,'#fff3e4');area((4.5,-2.2,2.6),(0,0,1.3),2.2,170,'#dfe8ff');area((2.2,3.4,4.6),(0,0,1.4),1.6,300);area((0,-6,2.6),(0,0,1.3),2.5,90)
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.lens=36*9.5/(2.3 if bg else (4.3 if jeu=='objets' else 2.66));q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;q.location=(0,-9.4,2.7);q.rotation_euler=(Vector((0,0,1.42 if jeu=='objets' else 1.2))-q.location).to_track_quat('-Z','Y').to_euler()
    S.render.image_settings.file_format='PNG';S.render.filepath=W+'out/%s/%s.png'%(jeu,nom);bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    jeu=sys.argv[1];w,h,sp=map(int,sys.argv[2:5])
    for r in sys.argv[5:] or JEUX[jeu]:
        try:rendre(jeu,r,*JEUX[jeu][r],w,h,sp)
        except Exception:
            import traceback;print('RATE',r);traceback.print_exc()
