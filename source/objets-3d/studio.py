import bpy,sys,math
from math import pi,sin,cos,radians as R
from mathutils import Vector
import os; W=os.path.dirname(os.path.abspath(__file__))+'/'; os.makedirs(W+'out',exist_ok=True)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(h,rough=.38,metal=0,coat=0,emit=0,trans=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];i=b.inputs
    i['Base Color'].default_value=lin(h);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.08
    if emit:i['Emission Color'].default_value=lin(h);i['Emission Strength'].default_value=emit
    return m
O=[]
def fin(o,m,bev=0,seg=5,smooth=True,sub=0):
    o.data.materials.clear();o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(35)
    if sub:
        s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
        if bev or not sub:
            n=o.modifiers.new('n','WEIGHTED_NORMAL');n.keep_sharp=False
    O.append(o);return o
def cur():return bpy.context.object
def box(s,l,m,bev=.06,r=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=r);o=cur();o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev)
def cyl(r,h,l,m,rot=(0,0,0),bev=.03,r2=None,v=96):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=l,rotation=rot,vertices=v)
    return fin(cur(),m,bev)
FX=(pi/2,0,0)
def sph(r,l,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=96,ring_count=48);o=cur();o.scale=s
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    O.append(o);return o
def tor(R1,r,l,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,location=l,rotation=rot,major_segments=128,minor_segments=40);o=cur()
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    O.append(o);return o
def ext(pts,d,l,m,bev=.05,rot=FX,holes=()):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(d/2-bev,.001);c.bevel_depth=bev;c.bevel_resolution=6;c.offset=-bev
    for P in [pts,*holes]:
        s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,P):p.co=(x,y,0,1)
    o=bpy.data.objects.new('e',c);bpy.context.collection.objects.link(o);o.location=l;o.rotation_euler=rot;c.materials.append(m);O.append(o);return o
def rnd(pts,r,n=8):
    out=[];N=len(pts)
    for i in range(N):
        a,b,c=Vector(pts[i-1]),Vector(pts[i]),Vector(pts[(i+1)%N]);u=(a-b);v=(c-b);q=min(r,u.length*.45,v.length*.45);p0=b+u.normalized()*q;p2=b+v.normalized()*q
        for k in range(n+1):t=k/n;out.append(tuple(p0*(1-t)**2+b*2*t*(1-t)+p2*t*t))
    return out
def txt(s,size,d,l,m,bev=.03,rot=FX):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=bpy.data.fonts.load(W+'outfit.ttf',check_existing=True);c.size=size;c.extrude=d/2;c.bevel_depth=bev;c.bevel_resolution=5;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=24
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.location=l;o.rotation_euler=rot;c.materials.append(m);O.append(o);return o
def lathe(prof,l,m,n=128,mod=None,solid=0,sub=1):
    V=[];F=[]
    for r,z in prof:
        for k in range(n):a=2*pi*k/n;v=(r*cos(a),r*sin(a),z);V.append(mod(*v) if mod else v)
    for j in range(len(prof)-1):
        for k in range(n):F.append((j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k))
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=l;me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    if solid:s=o.modifiers.new('so','SOLIDIFY');s.thickness=solid;s.offset=0
    s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub;O.append(o);return o
def tube(P,r,m):
    c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(len(P)-1)
    for b,p in zip(s.bezier_points,P):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    c.resolution_u=24;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);c.materials.append(m);O.append(o);return o
def group(rot=(0,0,0),loc=(0,0,0),s=1,items=None):
    bpy.ops.object.empty_add(location=(0,0,0));e=cur()
    for o in(items or O):
        if o.parent is None:o.parent=e
    e.rotation_euler=rot;e.location=loc;e.scale=(s,)*3;O.append(e);return e
BR=lambda:mat('#d9a55a',.22,1);ST=lambda:mat('#d5d8de',.2,1);BK=lambda:mat('#0d0d10',.16,0,.6);IV=lambda:mat('#f3ece0',.4,0,.2)

def undercover(c):
    f=mat(c,.75)
    f.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.06
    def md(x,y,z):
        r=math.hypot(x,y)
        if z>.06 or r<.7:
            t=max(0,min(1,z/.95));x*=1-.12*t;y*=1.12
            z-=.24*math.exp(-(x/.2)**2)*t**4*(1 if abs(y)<.62 else .5)
            if y<0:x*=1-.34*t*min(1,-y/.55)
        else:
            q=(r-.66)/.75;y*=1+.1*(1-q);z+=.15*q*(x/r)**2+.1*q*(max(0,y)/r)**2-.16*q*(max(0,-y)/r)**2
        return x,y,z
    lathe([(0.001,.95),(.25,.95),(.42,.93),(.53,.85),(.59,.6),(.64,.3),(.665,.1),(.69,.03),(.78,.0),(.92,0),(1.08,.0),(1.2,.0),(1.24,.0)],(0,0,1.65),f,mod=md,solid=.05,sub=2)
    lathe([(.672,.06),(.668,.12),(.655,.2),(.645,.29)],(0,0,1.65),mat('#d9a55a',.45,.6),mod=lambda x,y,z:md(x*1.03,y*1.03,z+.001),solid=.03)
    L=rnd([(-.4,.17),(.36,.2),(.33,-.1),(.12,-.24),(-.2,-.22),(-.38,-.02)],.14)
    for s in(1,-1):
        ext([(s*x,y) for x,y in L][::s],.09,(s*.43,-.62,1.12),BK(),.03)
        box((.05,1.0,.07),(s*.82,-.12,1.24),BK(),.02)
    box((.16,.06,.06),(0,-.62,1.2),BR(),.02);group((R(-4),R(7),R(-20)),(0,0,-.05),1.02)
def fugitif(c):
    m=mat(c,.25,0,.6);P=[(.001,-1.25)]
    for k in range(1,9):t=k/9;P.append((.04+.66*t**1.25,-1.25+t*.95))
    for k in range(0,15):a=R(-25+k*115/14.5);P.append((.82*cos(a),.12+.82*sin(a)))
    P.append((.001,.94));lathe(P,(0,0,1.6),m,sub=2)
    cyl(.42,.16,(0,-.74,1.75),IV(),FX,.05);tor(.42,.05,(0,-.8,1.75),BR(),FX);
    for r in(.55,.95):tor(r,.028,(0,0,.03),BR())
    group((0,R(9),0),(0,0,.12))
def loup(c):
    m=mat(c,.42,0,.25)
    H=dict(et=(.86,.12,1.62),ei=(.2,-.1,.86),eo=(.94,.2,.62),ec=(.55,.32,.95),fc=(0,-.28,.78),br=(.34,-.5,.42),nb=(0,-.62,.34),eo2=(.68,-.2,.34),ck=(1.08,.25,-.02),cl=(.66,.02,-.42),mt=(.2,-.86,-.12),nt=(0,-1.28,-.2),ns=(.17,-1.2,-.3),ms=(.27,-.8,-.46),ch=(0,-.98,-.66),jw=(.4,-.12,-.78),jc=(0,-.3,-.95),bk=(0,.6,0))
    K=list(H);V=[];ix={}
    for s in(1,-1):
        for k in K:
            x,y,z=H[k]
            if x==0 and s==-1:ix[k,s]=ix[k,1];continue
            ix[k,s]=len(V);V.append((x*s,y,z))
    T='et ei ec,et ec eo,et eo ei,ei eo eo2,ei eo2 br,fc ei br,fc br nb,br eo2 mt,br mt nb,nb mt nt,mt ns nt,mt ms ns,eo2 cl ms,eo2 ms mt,eo ck eo2,eo2 ck cl,cl jw ms,ms jw ch,jw jc ch,ns ms ch,nt ns ch,ck bk cl,cl bk jw,jw bk jc,eo bk ck,ei bk eo,fc bk ei'
    F=[]
    for t in T.split(','):
        a=t.split()
        for s in(1,-1):f=[ix[k,s] for k in a];F.append(f if s==1 else f[::-1])
    me=bpy.data.meshes.new('w');me.from_pydata(V,[],F);o=bpy.data.objects.new('w',me);bpy.context.collection.objects.link(o)
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);fin(o,m,.012,2,smooth=False)
    e=mat('#ffc04a',.3,0,0,5)
    for s in(1,-1):
        p=[(s*.24,-.665,.2),(s*.58,-.36,.32),(s*.46,-.5,.13)]
        me=bpy.data.meshes.new('e');me.from_pydata(p,[],[(0,1,2)]);q=bpy.data.objects.new('e',me);bpy.context.collection.objects.link(q);so=q.modifiers.new('s','SOLIDIFY');so.thickness=.06;so.offset=0;me.materials.append(e);O.append(q)
    sph(.13,(0,-1.25,-.2),BK(),(1.1,.8,.75));group((R(4),0,R(-24)),(0,0,1.38),1.0)
    sph(1.05,(.55,2.6,2.55),mat('#f1d9a0',.8,0,0,.55))
def mission(c):
    p=mat('#efe4d2',.6);p2=mat('#e2d3bb',.6)
    box((2.3,.16,1.5),(0,0,0),p,.04);ext(rnd([(-1.13,.74),(1.13,.74),(0,-.18)],.12),.07,(0,-.11,0),p2,.025)
    w=mat(c,.28,0,.5);n=28;ext([((.33+.03*sin(k*2.3)+.02*sin(k*5.1))*cos(2*pi*k/n),(.33+.03*sin(k*2.3)+.02*sin(k*5.1))*sin(2*pi*k/n)) for k in range(n)],.14,(0,-.2,-.08),w,.05)
    ext([((.2 if k%2==0 else .085)*sin(pi*k/5),(.2 if k%2==0 else .085)*cos(pi*k/5)) for k in range(10)],.08,(0,-.27,-.08),w,.02)
    group((R(-10),R(-12),R(-22)),(0,0,1.35),1.0)
def qui(c):
    m=mat(c,.3,0,.5);o=[(-.95,.35),(.95,.3),(-.05,-.75)]
    prof=[(.001,1.3)]+[(.3*sin(R(a)),1.0+.3*cos(R(a))) for a in range(12,150,12)]+[(.17,.68),(.21,.5),(.32,.25),(.42,.12),(.44,.05),(.42,0),(.001,0)]
    for i,(x,y) in enumerate(o):
        lathe(prof,(x,y,0),BR() if i==2 else m,sub=2);O[-1].scale=(1.12,)*3
    txt('?',1.1,.16,(-.05,-.75,2.08),IV(),.04);group((0,0,R(10)),(0,.2,0),1.0)
def braquage(c):
    m=mat(c,.34,0,.3);st=ST()
    box((2.0,1.5,2.0),(0,0,1.16),m,.13);box((1.6,.12,1.6),(0,-.76,1.16),mat(c,.28,0,.5),.07);box((1.68,.02,1.68),(0,-.74,1.16),BK(),.01)
    for z in(.72,1.6):cyl(.075,.34,(-.86,-.84,z),st,bev=.02)
    cyl(.4,.1,(.1,-.86,1.16),st,FX,.03);cyl(.15,.42,(.1,-.98,1.16),BR(),FX,.04);tor(.47,.055,(.1,-1.1,1.16),BR(),FX)
    for k in range(4):
        a=pi*k/4;cyl(.035,.94,(.1,-1.1,1.16),BR(),(0,a,0),0)
    for x in(-.75,.75):
        for y in(-.5,.5):cyl(.13,.18,(x,y,.09),BK())
    group((0,0,R(-27)),(0,.2,0),.98)
def photo(c):
    m=mat(c,.45,0,.15);b=BK()
    box((2.2,.72,1.3),(0,0,0),b,.14);box((2.24,.76,.72),(0,0,-.1),m,.1);box((.85,.62,.32),(0,0,.74),b,.1);box((.6,.05,.17),(0,-.32,.76),mat('#fff3da',.2,0,0,1.2),.02)
    cyl(.58,.3,(0,-.48,-.06),ST(),FX,.04);cyl(.52,.36,(0,-.74,-.06),b,FX,.04);tor(.45,.05,(0,-.92,-.06),ST(),FX)
    sph(.42,(0,-.72,-.06),mat('#16264a',.04,0,1),(1,.55,1));cyl(.16,.14,(-.78,0,.7),ST());cyl(.2,.12,(.8,0,.69),ST());cyl(.08,.05,(.84,-.38,.46),mat('#e8432e',.3,0,0,.6),FX,.01)
    group((R(8),0,R(-24)),(0,0,1.3),1.0)
def tueur(c):
    s=ST()
    V=[(0,0,-1.5),(.25,0,-.6),(.23,0,.45),(-.23,0,.45),(-.25,0,-.6),(0,-.09,-1.0),(0,-.1,.45),(0,.09,-1.0),(0,.1,.45)]
    F=[(0,1,5),(1,2,6,5),(0,5,4),(4,5,6,3),(0,7,1),(1,7,8,2),(0,4,7),(4,3,8,7)]
    me=bpy.data.meshes.new('k');me.from_pydata(V,[],F);o=bpy.data.objects.new('k',me);bpy.context.collection.objects.link(o);fin(o,mat('#f2f4f8',.32,.85),0,smooth=False)
    b=BR();box((1.0,.2,.14),(0,0,.52),b,.05);sph(.12,(.52,0,.52),b);sph(.12,(-.52,0,.52),b);cyl(.12,.75,(0,0,.94),mat('#7c1620',.35,0,.4))
    for z in(.68,.82,.96,1.1,1.24):tor(.125,.022,(0,0,z),b)
    sph(.19,(0,0,1.42),b);group((R(6),R(17),R(-22)),(-.12,0,1.42),1.08)
def bac(c):
    m=mat(c,.35,0,.4);iv=IV()
    def cube(ch,l,r,a,b_):
        i=len(O);box((1,1,1),(0,0,0),a,.11);txt(ch,.8,.07,(0,-.52,0),b_,.012);x=O[i:];group((0,0,R(r)),l,1,x)
    cube('A',(.02,-.05,1.52),-14,m,iv);cube('B',(-.6,0,.5),-24,iv,m);cube('C',(.62,.05,.5),9,mat('#e9b44c',.35,0,.4),iv);group((0,0,R(-4)),(0,0,0),1.02)
def ordre(c):
    cyl(1.05,.16,(0,0,.08),IV(),bev=.06);cyl(.12,2.2,(0,0,1.2),IV());z=.4
    for i,(q,h) in enumerate([(.78,c),(.66,'#f3ece0'),(.55,'#d9a55a'),(.45,c),(.36,'#f3ece0')]):
        r=.25-.018*i;tor(q,r,(.03*sin(i*2),0,z),BR() if i==2 else mat(h,.28,0,.5));z+=r*1.82
    sph(.24,(0,0,z+.1),mat(c,.28,0,.5));group((R(3),R(6),0),(0,0,0),1.0)
def rafale(c):
    ext(rnd([(.35,1.35),(-.78,-.12),(-.08,-.12),(-.38,-1.35),(.8,.3),(.1,.3)],.13),.62,(0,0,0),mat(c,.3,0,.6),.09);group((R(-4),R(8),R(-34)),(0,0,1.55),1.05)
def proche(c):
    m=mat(c,.32,0,.4);iv=IV()
    for r,y,q in((1.12,0,m),(.86,-.06,iv),(.6,-.12,m),(.33,-.18,iv),(.14,-.23,BR())):cyl(r,.2,(0,y,0),q,FX,.04)
    i=len(O);cyl(.035,1.3,(0,0,.65),ST(),bev=0);cyl(.075,.5,(0,0,.75),BK(),bev=.02)
    for k in range(3):
        a=2*pi*k/3;o=ext(rnd([(0,1.0),(.27,1.15),(.27,1.5),(0,1.35)],.04),.03,(0,0,0),m,.008,(pi/2,0,a))
    group((R(68),0,R(-28)),(.2,-.3,.2),1,O[i:]);group((R(-6),0,R(-28)),(0,.2,1.3),1.0)
def tanks(c):
    m=mat(c,.42,0,.2);d=mat('#22251c',.5)
    for s in(1,-1):
        ext(rnd([(-1.2,.12),(-1.0,-.32),(1.0,-.32),(1.2,.12),(1.05,.3),(-1.05,.3)],.2),.42,(0,s*.62,.36),d,.05)
        for x in(-.78,-.26,.26,.78):cyl(.2,.08,(x,s*.62-.23*(1 if s==-1 else -1),.32),BR(),FX,.02)
    box((2.2,1.0,.42),(0,0,.72),m,.14);cyl(.62,.42,(-.1,0,1.1),m,bev=.12);sph(.5,(-.1,0,1.25),m,(1,1,.6));cyl(.12,1.3,(.95,0,1.2),m,(0,R(84),0),.03);cyl(.17,.26,(1.6,0,1.27),m,(0,R(84),0),.04);cyl(.2,.1,(-.25,0,1.56),BR(),bev=.03)
    cyl(.018,.9,(-.75,.3,1.4),ST(),bev=0);sph(.05,(-.75,.3,1.86),mat('#e8432e',.3));group((0,0,R(28)),(-.1,.1,.05),.92)
def course(c):
    b=mat('#17181c',.5);tor(1.0,.13,(0,0,0),b,FX);r=mat('#d02c2c',.3,0,.4)
    for a in(90,210,330):
        pass
    ext(rnd([(-.95,.12),(.95,.12),(.95,-.1),(.35,-.22),(.2,-.95),(-.2,-.95),(-.35,-.22),(-.95,-.1)],.1),.09,(0,.02,0),ST(),.03)
    cyl(.34,.2,(0,-.06,-.02),b,FX,.06);cyl(.2,.24,(0,-.08,-.02),r,FX,.05)
    for s in(1,-1):cyl(.055,.12,(s*.6,-.05,.02),r,FX,.02)
    tor(1.0,.135,(0,0,0),r,FX);t=O[-1]
    for v in t.data.vertices:pass
    import bmesh;bm=bmesh.new();bm.from_mesh(t.data);bmesh.ops.delete(bm,geom=[f for f in bm.faces if not(abs(f.calc_center_median().x)<.16 and f.calc_center_median().y>0)],context='FACES');bm.to_mesh(t.data)
    group((R(-16),R(-14),R(-24)),(0,.1,1.4),1.05)
def dessin(c):
    i=len(O);m=mat(c,.3,0,.5);cyl(.24,1.9,(0,0,1.45),m,bev=.02,v=6);O[-1].modifiers.clear()
    for p in O[-1].data.polygons:p.use_smooth=False
    cyl(.24,.5,(0,0,.25),mat('#ecc99a',.6),bev=0,r2=.0,rot=(pi,0,0));cyl(.085,.18,(0,0,.088),BK(),bev=0,r2=0,rot=(pi,0,0));cyl(.245,.26,(0,0,2.5),BR(),bev=.02)
    cyl(.235,.26,(0,0,2.72),mat('#f08a8a',.6),bev=.07);group((0,R(27),R(-20)),(.02,-.35,.03),1,O[i:])
    tube([(-1.3,.3,.05),(-.95,-.25,.05),(-.6,.25,.05),(-.35,-.35,.05),(-.05,.05,.05),(.02,-.35,.05)],.05,IV())
G=[('undercover',undercover,'#7d1c3a','#120a0d'),('fugitif',fugitif,'#b5451f','#e2602c'),('loup-garou',loup,'#1c2647','#5b6da6'),('mission-secrete',mission,'#7c1c1c','#b32626'),('qui-de-nous',qui,'#125a62','#1f8a93'),('braquage',braquage,'#173f70','#2f6db5'),('chasse-photo',photo,'#b27a22','#c98f35'),('tueur',tueur,'#26262b','#555555'),('petit-bac',bac,'#1d5b47','#2c8a69'),('bon-ordre',ordre,'#b7603a','#d9744a'),('rafale',rafale,'#b07a08','#ffd84a'),('plus-proche',proche,'#8f2236','#c4304b'),('tanks',tanks,'#4a5530','#7c8c4c'),('course',course,'#8b9099','#ffffff'),('dessin',dessin,'#33457f','#5672cf')]
def render(name,fn,bg,c,w,h,sp):
    O.clear();bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    S.render.engine='CYCLES';S.cycles.samples=sp;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.resolution_x=w;S.render.resolution_y=h;S.render.threads_mode='AUTO'
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=lin('#dfe6f5');wd.node_tree.nodes['Background'].inputs[1].default_value=.16
    fn(c)
    n=16;P=[(-14,0)]+[(4+3*sin(pi/2*k/n),3-3*cos(pi/2*k/n)) for k in range(n+1)]+[(7,14)];V=[(x,y,z) for y,z in P for x in(-14,14)];me=bpy.data.meshes.new('bg');me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)]);o=bpy.data.objects.new('bg',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    bm=mat(bg,.8);bm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.15;me.materials.append(bm)
    def area(l,t,s,e,col='#ffffff'):
        L=bpy.data.lights.new('a','AREA');L.energy=e;L.size=s;L.color=lin(col)[:3];q=bpy.data.objects.new('a',L);S.collection.objects.link(q);q.location=l;q.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
    area((-3.6,-2.2,6.2),(0,0,1.2),2.2,620,'#fff3e4');area((4.5,-1.2,3.0),(0,0,1.5),2.0,105,'#dfe8ff');area((2.2,3.6,5.2),(0,0,1.4),1.6,330);area((0,-6,5),(0,0,1.6),2.5,45)
    cam=bpy.data.cameras.new('c');cam.sensor_fit='HORIZONTAL';cam.lens=90;q=bpy.data.objects.new('c',cam);S.collection.objects.link(q);S.camera=q;q.location=(0,-9.4,2.9);q.rotation_euler=(Vector((0,0,1.35))-q.location).to_track_quat('-Z','Y').to_euler();cam.shift_y=-.34
    S.render.image_settings.file_format='PNG';S.render.filepath=W+'out/'+name+'.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    w,h,sp=map(int,sys.argv[1:4]);sel=sys.argv[4:]
    for g in G:
        if not sel or g[0] in sel:
            try:render(*g,w,h,sp)
            except Exception as e:
                import traceback;traceback.print_exc()
