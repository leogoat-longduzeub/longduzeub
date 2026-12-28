# Le décor du loup-garou : le même village de jouet, la nuit et le jour.
#   STYLE=verre python village.py nuit|jour 690 1495 32 telephone   |   nuit|jour 1600 900 32 tv   -> out/<style>/village/<moment>-<nom>.png
from studio import *
import random
import studio,styles
ST_=styles.ST_
brut=styles.base_mat
def mat(h,rough=.38,metal=0,coat=0,emit=0,trans=0):   # tout est laqué, sauf le sol et les lumières
    if metal or emit or rough>.9:return brut(h,rough,metal,coat,emit)
    if ST_=='laque':return brut(h,.32,0,1)
    if ST_=='matiere':return styles.bois(styles.ton(h,.9,1.1)) if rough==.6 else brut(h,.7)
    m=brut(styles.ton(h,1,1.35),.08);b=styles.noeuds(m)[1].inputs;b['Transmission Weight'].default_value=.75;b['IOR'].default_value=1.4;return m
def rendre(moment,w,h,sp,nom):
    random.seed(7);O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;nuit=moment=='nuit'
    S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=8 if ST_=='verre' else 4;S.render.resolution_x=w;S.render.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=.55 if nuit else .1
    fond='#1c2a52' if nuit else '#6d8fb8'
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;f=wd.node_tree.nodes['Background'].inputs;f[0].default_value=lin('#5a78c8' if nuit else '#dfe9ff');f[1].default_value=.4 if nuit else .75
    n=16;P=[(-14,0)]+[(9+3*sin(pi/2*k/n),3-3*cos(pi/2*k/n)) for k in range(n+1)]+[(12,40)];me=bpy.data.meshes.new('f');me.from_pydata([(x,y,z) for y,z in P for x in(-40,40)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)]);o=bpy.data.objects.new('f',me);S.collection.objects.link(o);me.materials.append(mat(fond,.95))
    for p in me.polygons:p.use_smooth=True
    murs=[mat(c,.7) for c in('#5b6da6','#46568a','#7a86b0')] if nuit else [mat(c,.7) for c in('#efe6d6','#d9cbb4','#c9b79c')]
    toits=[mat(c,.6) for c in('#26325c','#1f2949','#33406e')] if nuit else [mat(c,.6) for c in('#a5533a','#8c4431','#b7603a')]
    lum=mat('#ffbf5a',.4,0,0,7) if nuit else mat('#33425f',.2,0,.5);bois=mat('#2a2f4a' if nuit else '#6b4a30',.7);sap=[mat(c,.75) for c in(('#1f3a4a','#18303f') if nuit else ('#3f6b4a','#34593e'))]
    def maison(x,y,l,p,hh,r):
        k=len(O);box((l,p,hh),(0,0,hh/2),random.choice(murs),.03);t=l*.62;ext([(-l*.62,0),(l*.62,0),(0,t)],p*1.15,(0,0,hh),random.choice(toits),.03);cyl(.022,p*1.17,(0,0,hh+t-.02),BR(),FX,0)
        for q in(-1,1):box((l*.17,.05,hh*.26),(q*l*.24,-p/2-.01,hh*.62),lum,.01)
        box((l*.2,.05,hh*.42),(0,-p/2-.01,hh*.21),bois,.01);group((0,0,R(r)),(x,y,0),1,O[k:])
    def sapin(x,y,s):
        m=random.choice(sap);cyl(.07*s,.4*s,(x,y,.2*s),bois,bev=0)
        for i,(r,z) in enumerate(((.5,.65),(.4,1.05),(.28,1.42))):cyl(r*s,.7*s,(x,y,z*s),m,bev=.01,r2=.02,v=24)
    L=5.2 if w>h else 2.3
    x=-L
    while x<L:
        l=random.uniform(.75,1.05);maison(x+l/2,random.uniform(1.6,2.6),l,.9,random.uniform(.6,1.05),random.uniform(-14,14));x+=l+random.uniform(.15,.4)
    x=-L*1.2
    while x<L*1.2:sapin(x,random.uniform(3.6,5.2),random.uniform(1.0,1.75));x+=random.uniform(.45,.8)
    for x in(-L*.92,-L*.62,L*.6,L*.95):sapin(x,random.uniform(-.1,.6),random.uniform(.6,.85))
    k=len(O);box((.5,.5,1.7),(0,0,.85),murs[1],.03);cyl(.44,.9,(0,0,2.15),toits[0],(0,0,pi/4),.02,r2=.01,v=4);sph(.055,(0,0,2.62),BR());box((.13,.05,.28),(0,-.26,1.35),lum,.01);group((0,0,R(8)),(.15*L,2.9,0),1,O[k:])
    if nuit and w>h:sph(1.2,(3.4,9.5,4.9),mat('#f1d9a0',.8,0,0,.75))
    def area(l,t,s,e,c='#ffffff'):
        q=bpy.data.lights.new('a','AREA');q.energy=e;q.size=s;q.color=lin(c)[:3];o=bpy.data.objects.new('a',q);S.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
    if nuit:area((-5,-3,7),(0,2,.5),3,1000,'#9db4ff');area((5,7,6),(0,2,1),2.5,700,'#ffe2b0')
    else:area((-5,-4,8),(0,2,.5),3,1300,'#fff0d8');area((6,-2,5),(0,2,.5),3,300,'#dfe8ff')
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;q.location=(0,-12,4.0);c.lens=36*14/(4.7 if w<h else 11.5)
    q.rotation_euler=(Vector((0,2,1.1))-q.location).to_track_quat('-Z','Y').to_euler();c.shift_y=.76 if w<h else .14
    S.render.image_settings.file_format='PNG';S.render.filepath=W+'out/%s/village/%s-%s.png'%(ST_,moment,nom);bpy.ops.render.render(write_still=True)
rendre(sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5])
