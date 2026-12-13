"""Lofts, curved sweeps and relief registration on a three-dimensional surface."""
import carving as c
from carving import path, bounds, blend
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import PchipInterpolator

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
