"""Construct a mesh from local signed fields and encode per-vertex occlusion.
Used by bridge-lions and garden-bronze. Coordinates are right-handed XYZ,
with y upwards and the positive z axis at the front of the sculpture.
"""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy
import vtk,sys,struct,gzip,time
from math import sin,cos,pi,sqrt

ROOT=Path(__file__).resolve().parent.parent
out=(ROOT/'dist' if (ROOT/'dist/assets').is_dir() else ROOT)/'assets'

def configure(res,lower,upper):
    global grid,field,size,resolution,lo,hi,step
    resolution=res
    lo=np.array(lower)
    hi=np.array(upper)
    step=1/resolution
    size=np.ceil((hi-lo)*resolution).astype(int)
    grid=[np.arange(n,dtype='f')*step+u for n,u in zip(size,lo.astype('f'))]
    field=np.empty(tuple(size[::-1]),dtype='f')
def bounds(a,b):
    i=np.maximum(0,np.floor((a-lo)*resolution).astype(int))
    j=np.minimum(size,np.ceil((b-lo)*resolution).astype(int)+1)
    s=tuple(slice(k,l) for k,l in zip(i,j))
    return (grid[0][s[0]][None,None,:],grid[1][s[1]][None,:,None],grid[2][s[2]][:,None,None],field[s[::-1]])
def blend(A,B,r,cut):
    if cut: A*=-1
    if r>0:
        u=np.maximum(r-np.abs(B-A),0)
        np.minimum(A,B,out=A)
        A-=u*u*(.25/r)
    else:np.minimum(A,B,out=A)
    if cut:A*=-1

# Organic volumes have low-frequency, smooth joins. Fine engraving and
# stone undercuts use the identical surface with a subtractive profile.
def oval(x,y,z,a,b,c,k=.014,cut=False,tilt=0,turn=0):
    R=np.array([a,b,c])
    P=np.array([x,y,z])
    U=R.copy()
    if tilt:U[1]=U[2]=max(b,c)
    if turn:U[0]=U[2]=max(a,U[2])
    e=(k*1.5+step*4)/min(R)
    X,Y,Z,V=bounds(P-(1+e)*U,P+(1+e)*U)
    X=X-x;Y=Y-y;Z=Z-z
    if turn:X,Z=X*cos(turn)+Z*sin(turn),Z*cos(turn)-X*sin(turn)
    if tilt:Y,Z=Y*cos(tilt)+Z*sin(tilt),Z*cos(tilt)-Y*sin(tilt)
    D=(np.sqrt((X/a)**2+(Y/b)**2+(Z/c)**2)-1)*min(a,b,c)
    blend(V,D,k,cut)
def path(row,k=.006,cut=False):
    for p,q in zip(row,row[1:]):
        x,y,z,a=p
        u,v,w,b=q
        d=max(a,b)+k*2+step*5
        X,Y,Z,V=bounds(np.minimum(p[:3],q[:3])-d,np.maximum(p[:3],q[:3])+d)
        dx=u-x;dy=v-y;dz=w-z
        X=X-x;Y=Y-y;Z=Z-z
        t=np.clip((X*dx+Y*dy+Z*dz)/(dx*dx+dy*dy+dz*dz+1e-10),0,1)
        D=np.sqrt((X-t*dx)**2+(Y-t*dy)**2+(Z-t*dz)**2)-(a+t*(b-a))
        blend(V,D,k,cut)
def curl(x,y,z,R,direction=1,angle=0,th=.009,cut=False,axis=0,elev=0,arc=1.21):
    pts=[]
    for i in range(17):
        f=i/16
        a=angle+direction*f*2*pi*arc
        r=R*(1-.82*f)
        dx=cos(a)*r;dy=sin(a)*r;dz=f*elev
        pts.append((x+dx*cos(axis)+dz*sin(axis),y+dy,z+dz*cos(axis)-dx*sin(axis),th*(1-.346*f)))
    path(pts,.003,cut)

def extract(draw,pose):
    field.fill(.22)
    draw(pose)
    np.maximum(field,-grid[1][None,:,None],out=field)
    volume=vtk.vtkImageData()
    volume.SetDimensions(*size.tolist())
    volume.SetOrigin(*lo.tolist())
    volume.SetSpacing(step,step,step)
    volume.GetPointData().SetScalars(numpy_to_vtk(field.flatten(),deep=1))
    surf=vtk.vtkFlyingEdges3D()
    surf.SetInputData(volume);surf.SetValue(0,0);surf.ComputeNormalsOff()
    surf.Update()
    pieces=vtk.vtkPolyDataConnectivityFilter()
    pieces.SetInputData(surf.GetOutput())
    pieces.SetExtractionModeToLargestRegion()
    pieces.Update()
    # A light pass on the sampled field softens the islands of contact
    # without erasing the deep cuts between the lip and the teeth.
    relax=vtk.vtkWindowedSincPolyDataFilter()
    relax.SetInputData(pieces.GetOutput())
    relax.SetNumberOfIterations(14);relax.SetPassBand(.071)
    relax.NormalizeCoordinatesOn();relax.BoundarySmoothingOff()
    relax.Update()
    full=relax.GetOutput()
    print('carving',pose,'triangles',full.GetNumberOfCells(),flush=True)
    return full

def bake(mesh,target):
    q=vtk.vtkQuadricDecimation()
    q.SetInputData(mesh)
    q.SetTargetReduction(max(.001,1-target/mesh.GetNumberOfCells()))
    q.VolumePreservationOn()
    q.Update()
    norm=vtk.vtkPolyDataNormals()
    norm.SetInputData(q.GetOutput())
    norm.SplittingOff();norm.ComputePointNormalsOn();norm.ComputeCellNormalsOff()
    norm.ConsistencyOn();norm.AutoOrientNormalsOn();norm.Update()
    f=norm.GetOutput()
    p=vtk_to_numpy(f.GetPoints().GetData()).astype('f')
    n=vtk_to_numpy(f.GetPointData().GetNormals()).astype('f')
    a=vtk_to_numpy(f.GetPolys().GetData()).reshape(-1,4)[:,1:]
    assert np.all(np.isfinite(n)) and np.all(np.isfinite(p)) and len(p)<65536
    # Sample the original signed surface in the direction of the normal.
    # The crease term is lighting independent and stays put as one orbits.
    d=np.zeros(len(p),'f')
    for r,w in [(.012,.26),(.028,.22),(.054,.21),(.103,.18),(.195,.13)]:
        samples=(p+n*r-lo)*resolution
        value=map_coordinates(field,samples.T[::-1],order=1,mode='constant',cval=r)
        d+=w*np.clip(1-value/r,0,1)
    oc=np.clip(1-.765*d,.49,1)
    # Vertex order follows the first triangle that uses each vertex. Delta
    # coding on that order keeps a single near-detail request compact.
    ids,j=np.unique(a.flatten(),return_index=True)
    order=ids[np.argsort(j)]
    inv=np.zeros(len(p),'i')
    inv[order]=np.arange(len(order))
    verts=np.rint(p[order]*24576).astype('<i2')
    N=np.rint(n[order]*125).astype('i1')
    O=np.rint(oc[order]*255).astype('u1')
    idx=inv[a.ravel()].astype('<u2')
    def delta(a):return np.diff(a,prepend=0).astype('<u2').tobytes()
    return (struct.pack('<II',len(order),len(idx))+
        b''.join(delta(v) for v in verts.T)+N.T.copy().tobytes()+O.tobytes()+delta(idx))

def pack(slices,name):
    b=b'DHL1'+struct.pack('<I',len(slices))+b''.join(slices)
    outp=out/(name+'.bin')
    outp.write_bytes(gzip.compress(b,compresslevel=8,mtime=0))
    print(outp.name,len(b),outp.stat().st_size,flush=True)
