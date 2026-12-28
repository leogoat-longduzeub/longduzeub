# Les trois styles 3D, au choix par la variable STYLE : laque (laque et or, au départ), verre (verre coloré), matiere (marbre, bois et laiton).
# Exemple : STYLE=verre python styles.py photos 690 1495 72   -> out/verre/photos/...
# Reprend les formes de studio.py et personnages.py, change matières, lumières et têtes.
#   python styles.py photos 690 1495 72 [jeux]        -> out/laque/photos/<jeu>.png (commun/photos)
#   python styles.py loup-garou 400 520 72 [rôles]    -> out/laque/loup-garou/<rôle>.png (loup-garou/cartes)
#   python styles.py undercover 360 360 72 [rôles]    -> out/laque/undercover/<rôle>.png, sans fond (undercover/personnages)
#   python styles.py objets 520 520 72 [jeux]         -> out/laque/objets/<jeu>.png, sans fond (commun/objets)
import sys,os,colorsys,math
import bpy
import studio as A, personnages as P
from studio import *
ST_=os.environ.get('STYLE','laque')
base_mat=A.mat
def rgb(h):return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def hx(c):return '#%02x%02x%02x'%tuple(max(0,min(255,round(x*255))) for x in c)
def ton(h,s=1,v=1,vmin=0):
    a,b,c=colorsys.rgb_to_hsv(*rgb(h));return hx(colorsys.hsv_to_rgb(a,min(1,b*s),max(vmin,min(1,c*v))))
def noeuds(m):return m.node_tree,m.node_tree.nodes['Principled BSDF']
def bruit(m,echelle,detail=8,etire=(1,1,1),dist=0):
    t,b=noeuds(m);c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=etire;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=echelle;n.inputs['Detail'].default_value=detail;n.inputs['Distortion'].default_value=dist
    t.links.new(c.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector']);return n
def relief(m,n,force,d=.01):
    t,b=noeuds(m);u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=force;u.inputs['Distance'].default_value=d;t.links.new(n.outputs[0],u.inputs['Height']);t.links.new(u.outputs[0],b.inputs['Normal'])
def rampe(m,n,pts,vers='Base Color'):
    t,b=noeuds(m);r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(pts):e.new(.5)
    for x,(p,c) in zip(e,pts):x.position=p;x.color=lin(c) if isinstance(c,str) else (c,c,c,1)
    t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs[vers])
def marbre(clair='#efe9de',veine='#a89a86'):
    m=base_mat(clair,.22,0,.4);n=bruit(m,1.3,12,dist=1.6);rampe(m,n,[(.0,clair),(.46,clair),(.5,veine),(.535,clair),(1,clair)]);noeuds(m)[1].inputs['Subsurface Weight'].default_value=.12;noeuds(m)[1].inputs['Subsurface Radius'].default_value=(.1,.08,.06);return m
def bois(c):
    m=base_mat(c,.38,0,.35);n=bruit(m,3.2,10,(3,3,.35),2.2);rampe(m,n,[(.3,ton(c,1.1,.42)),(.5,ton(c,1,.85)),(.72,ton(c,.9,1.25))]);return m
def laiton(c='#c9974a',r=.27):
    m=base_mat(c,r,1);n=bruit(m,14,6,(1,1,14));rampe(m,n,[(.3,r-.08),(.7,r+.12)],'Roughness');return m
def cuir(c):
    m=base_mat(c,.42,0,.12);n=bruit(m,120,3);relief(m,n,.22,.008);return m
def velours(c):
    m=base_mat(ton(c,1.1,.85),.8);b=noeuds(m)[1];b.inputs['Sheen Weight'].default_value=.55;b.inputs['Sheen Roughness'].default_value=.35;b.inputs['Sheen Tint'].default_value=lin(ton(c,.7,1.5));relief(m,bruit(m,160,2),.15,.004);return m
TR=1   # part de transparence du verre : moins de 1 pour les petites images, sinon elles deviennent sombres
def mat(h,rough=.38,metal=0,coat=0,emit=0,trans=0):
    a,s,v=colorsys.rgb_to_hsv(*rgb(h));chaud=s>.25 and .04<a<.18
    if emit>1.5:return base_mat(h,rough,metal,coat,emit)
    if ST_=='laque':
        if metal:return base_mat('#e2ab52',.17,1) if chaud else base_mat('#a3a8b4',.22,1)
        if emit:return base_mat(h,.05 if emit>.45 else .25,0,1,emit*(1 if emit>.45 else .3))
        if v>.8 and s<.35:return base_mat('#ded5c4',.25,0,1)
        m=base_mat(ton(h,1.15,.76),.32,0,1);noeuds(m)[1].inputs['Coat Roughness'].default_value=.03;return m
    if ST_=='verre':
        if metal:return base_mat('#e6b768' if chaud else '#e3e6ec',.12,1)
        clair=v>.8 and s<.35;m=base_mat('#ffffff' if clair else ton(h,.95,1,.8),.32 if clair else .03,0,0,emit);b=noeuds(m)[1].inputs;b['Transmission Weight'].default_value=min(TR,.92) if clair else TR;b['IOR'].default_value=1.46;return m
    if metal:return laiton() if chaud else laiton('#b9bcc2',.24)
    if emit:return base_mat(h,.04,0,1,emit)
    if v>.8 and s<.35:return marbre()
    if v<.1:return base_mat(h,.12,0,1)
    if v<.22:return cuir(h)
    if chaud and v<.75:return bois(h)
    return velours(h) if rough>.3 else base_mat(h,.3,0,.6)
A.mat=P.mat=mat
def peau():
    if ST_=='laque':return base_mat('#e6b059',.25,1)
    if ST_=='verre':
        m=base_mat('#ffffff',.34);b=noeuds(m)[1].inputs;b['Transmission Weight'].default_value=.8;b['Subsurface Weight'].default_value=.2;return m
    return marbre()
# Le pion : pied tourné, taille fine, tête lisse sans visage.
def corps(c,x=0,y=0,k=1,rough=.42):
    m=mat(c,rough,0,.3)
    if ST_=='verre':noeuds(m)[1].inputs['Transmission Weight'].default_value=.68
    A.lathe([(.001,0),(.6,0),(.625,.02),(.63,.05),(.63,.11),(.61,.14),(.56,.155),(.555,.2),(.53,.25),(.44,.36),(.345,.56),(.275,.8),(.225,1.0),(.205,1.1),(.205,1.2),(.001,1.22)],(x,y,0),m,sub=2);A.O[-1].scale=(k,)*3
    for z,r,q in((.178,.565,.022),(1.1,.215,.03)):A.tor(r*k,q*k,(x,y,z*k),mat('#d9a55a',.22,1))
    return m
def tete(p='#efc39c',x=0,y=0,k=1,yeux='#0d0d10',e=0,gros=1,bouche=None):
    m=peau();A.sph(.4*k,(x,y,1.54*k),m,(.94,.97,1.08));return m
def cheveux(c,long=0,x=0,y=0,k=1):   # une calotte derrière la tête, le devant reste lisse
    m=mat(c,.55);A.sph(.415*k,(x,y+.1*k,1.6*k),m,(1,.95,1.04))
    if long:A.sph(.36*k,(x,y+.2*k,1.34*k),m,(1.1,.7,1.2))
    return m
P.cheveux=cheveux
def chasseur():corps('#6b4326');tete();cheveux('#4a2a16');P.bord('#3f5a34',1.8,.64);A.tor(.385,.035,(0,0,1.85),mat('#d9a55a',.2,1));A.tube([(.3,-.1,1.92),(.45,-.05,2.2),(.6,.05,2.36)],.04,mat('#c23b32',.3));i=len(O);A.cyl(.04,1.2,(0,0,1.3),A.ST(),bev=.01);A.box((.11,.09,.85),(0,0,.42),mat('#7a4524',.35),.04);A.tor(.05,.018,(0,0,.86),A.BR());A.group((0,R(6),0),(.66,-.35,.0),1,O[i:])
P.corps=corps;P.chasseur=chasseur;P.tete=tete;P.arc=lambda*a,**k:None
def aretes():   # un filet d'or sur les arêtes marquées seulement
    import bmesh
    for o in [o for o in bpy.data.objects if o.type=='MESH' and o.data.name.startswith('w')]:
        b=bmesh.new();b.from_mesh(o.data);k=bpy.data.curves.new('ar','CURVE');k.dimensions='3D';k.bevel_depth=.011;k.bevel_resolution=3;k.use_fill_caps=True
        for e in b.edges:
            if len(e.link_faces)==2 and e.calc_face_angle()>R(17):
                l=k.splines.new('POLY');l.points.add(1)
                for p,v in zip(l.points,e.verts):p.co=(*v.co,1)
        b.free();q=bpy.data.objects.new('ar',k);bpy.context.collection.objects.link(q);q.parent=o.parent;q.matrix_local=o.matrix_local;k.materials.append(mat('#d9a55a',.2,1))
def halo(m,c):   # le fond s'éclaire doucement derrière l'objet et s'assombrit vers les bords
    t,b=noeuds(m);g=t.nodes.new('ShaderNodeNewGeometry');d=t.nodes.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=(0,6.6,2.4);r_=t.nodes.new('ShaderNodeMapRange');r_.interpolation_type='SMOOTHSTEP';r_.inputs[1].default_value=.2;r_.inputs[2].default_value=5.2;r_.inputs[3].default_value=1;r_.inputs[4].default_value=0
    t.links.new(g.outputs['Position'],d.inputs[0]);t.links.new(d.outputs['Value'],r_.inputs[0]);x=t.nodes.new('ShaderNodeMath');x.operation='MULTIPLY';x.inputs[1].default_value=dict(laque=1.1,verre=.75,matiere=.55)[ST_];t.links.new(r_.outputs[0],x.inputs[0]);t.links.new(x.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=lin(ton(c,1,1.15))
FONDS=dict(laque=dict(V='#1f3a66',L='#5c1a22',S='#5e4116'),verre=dict(V='#3a63a8',L='#a83a42',S='#b9852f'),matiere=dict(V='#34506f',L='#6b2428',S='#7d6038'))[ST_]

JEUX=dict(P.JEUX);JEUX['loup-garou']=dict(P.JEUX['loup-garou'],chasseur=(chasseur,P.V));JEUX['photos']={n:((lambda f=f,c=c:f(c)),bg) for n,f,bg,c in A.G};JEUX['photos']['undercover']=(lambda:undercover('#241a1e'),'#7d1c3a')
CAMP={P.V:FONDS['V'],P.L:FONDS['L'],P.S:FONDS['S']}
def rendre(jeu,nom,w,h,sp,monte=None):   # monte : une scène à animer à la place de l'objet seul (scenes.py, tank_tire.py)
    fn,bg=JEUX[jeu][nom];O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;photo=jeu=='photos'
    if bg:bg=CAMP.get(bg) or ton(bg,*dict(laque=(1.08,.88),verre=(1.05,1.3),matiere=(.8,1.0))[ST_])
    S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=12 if ST_=='verre' else 7;S.cycles.transmission_bounces=10;S.cycles.caustics_refractive=False;S.cycles.caustics_reflective=False;S.cycles.sample_clamp_indirect=6
    S.render.resolution_x=w;S.render.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast' if ST_=='laque' else 'AgX - Medium High Contrast';S.view_settings.exposure=.2
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;f=wd.node_tree.nodes['Background'].inputs;f[0].default_value=lin('#cfd9ee');f[1].default_value=dict(laque=.09 if bg else .16,verre=.35 if bg else .7,matiere=.16 if bg else .25)[ST_]
    (monte or fn)();o=None
    if ST_=='verre':   # verre dépoli dans la masse : trop de facettes pour un verre clair, le loup devenait noir
        for q in [q for q in bpy.data.objects if q.type=='MESH' and q.data.name.startswith('w')]:
            i=noeuds(q.data.materials[0])[1].inputs;i['Transmission Weight'].default_value=min(i['Transmission Weight'].default_value,.6)
            if nom=='noir':i['Base Color'].default_value=lin('#3b3e55')
    if ST_!='verre':aretes()
    if bg:
        n=16;Q=[(-14,0)]+[(3.6+3*sin(pi/2*k/n),3-3*cos(pi/2*k/n)) for k in range(n+1)]+[(6.6,14)];me=bpy.data.meshes.new('f');me.from_pydata([(x,y,z) for y,z in Q for x in(-14,14)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(Q)-1)]);o=bpy.data.objects.new('f',me);S.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=True
        m=base_mat(bg,.34 if ST_=='laque' else .7);noeuds(m)[1].inputs['Specular IOR Level'].default_value=.35 if ST_=='laque' else .15;me.materials.append(m);halo(m,bg)
    else:S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
    sans=bpy.data.collections.new('sans fond');[sans.objects.link(x) for x in S.collection.all_objects if x!=o]
    def area(l,t,sx,sy,e,c='#ffffff',seul=False):   # seul : la lumière n'éclaire que l'objet, pas le décor
        q=bpy.data.lights.new('a','AREA');q.shape='RECTANGLE';q.energy=e;q.size=sx;q.size_y=sy;q.color=lin(c)[:3]
        x=bpy.data.objects.new('a',q);S.collection.objects.link(x);x.location=l;x.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
        if seul:x.light_linking.receiver_collection=sans
    T=(0,0,1.25)
    if ST_=='verre':   # la lumière vient de derrière et traverse la matière
        area((-3.6,-2.0,3.4),T,1.0,4.0,260,'#fff4e6',True);area((3.8,-1.0,2.4),T,.7,4.4,200,'#e6eeff',True);area((1.6,3.2,4.8),T,2.2,1.6,320,'#ffffff',True);area((-1.8,2.8,1.6),T,1,2,120,'#ffffff',True);area((0,-.8,5.4),T,2.6,1.2,180,'#fff6ea')
    elif ST_=='matiere':   # une grande fenêtre à gauche, ombres douces
        area((-4.2,-2.6,4.2),T,2.6,3.4,760,'#ffe9cf');area((4.6,-1.6,2.2),T,1.0,3.4,150,'#c8d8ff',True);area((2.0,3.2,4.4),T,1.2,2.2,220,'#fff1df',True)
    else:area((-3.6,-1.4,2.6),T,.7,4.6,330,'#fff0dc',True);area((3.8,-.6,2.6),T,.5,4.6,270,'#cfdcff',True);area((0,-.8,5.4),T,2.6,1.2,230,'#fff6ea');area((1.8,3.0,3.8),T,1.4,2.2,240,'#ffd9a0',True);area((-1.9,2.6,2.2),T,.8,3,120,'#ffe6c4',True);area((-1.2,-6.5,3.2),T,4.5,2.6,260,'#fff6ea',True)
    c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q
    if photo:c.lens=90;c.shift_y=-.34;q.location=(0,-9.4,2.9);v=1.35
    else:c.lens=36*9.5/(2.35 if bg else 4.3 if jeu=='objets' else 2.66);q.location=(0,-9.4,2.5);v=1.42 if jeu=='objets' else 1.2
    q.rotation_euler=(Vector((0,0,v))-q.location).to_track_quat('-Z','Y').to_euler()
    S.render.filepath=A.W+'out/%s/%s/%s.png'%(ST_,jeu,nom);bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    jeu=sys.argv[1];w,h,sp=map(int,sys.argv[2:5])
    for s in sys.argv[5:] or JEUX[jeu]:
        try:rendre(jeu,s,w,h,sp)
        except Exception:
            import traceback;print('RATE',s);traceback.print_exc()
