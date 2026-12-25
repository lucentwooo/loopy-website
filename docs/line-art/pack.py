# python3 pack.py <images folder>, run from the work folder. See README.md.
import json,numpy as np,sys
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur
OUT=sys.argv[1];W,H=1440,380
rd=lambda n,k:np.fromfile(f's2c-{n}-{k}.f32','<f4').reshape(H,W,4)[::-1]
meta={}
for n in('hero','steps'):
    j=json.load(open(f's2c-{n}.json'));P=np.array(j['path']);N=len(P)-1;L=j['len']
    a=np.argmax(P[:,0]>=0)/N;b=1-np.argmax(P[::-1,0]<=2880)/N
    S0,S1=a*L,b*L;span=S1-S0
    def enc(d,grow):
        u,nz=d[...,0],np.clip(d[...,1],0,1);m=u>=0
        if grow: # cover the picture's soft edges
            dist,(iy,ix)=edt(~m,return_indices=True);u=u[iy,ix];nz=np.where(m,nz,0);m=dist<1.5
        q=np.round(np.clip((u*L-S0)/span,0,1)*4095).astype(int);z=np.round(nz*15).astype(int)
        o=np.stack([q>>4,((q&15)<<4)|z,q*0],-1);o[~m]=[0,0,255]
        return o.astype('uint8')
    lay=['E','E2','L','L2'] if n=='hero' else ['E','E2']
    Image.fromarray(np.vstack([enc(rd(n,'top'),1)]+[enc(rd(n,k),0) for k in lay])).save(f'{OUT}/{n}-map.png',optimize=True)
    rows=[]
    for k in lay:
        x=np.array(Image.open(f's2c-{n}-{k}img.png').convert('RGBA'));x[rd(n,k)[...,0]<0]=0;rows.append(x)
    if n=='hero':
        x=np.array(Image.open('s2c-straight-full.png').convert('RGBA'));x[:,760:]=0
        tube=rd('straight','top')[...,0]>=0;tube=edt(~tube)<1.5
        ramp=np.clip((740-np.arange(W))/260,0,1)[None]*np.ones((H,1));x[...,3]=np.where(tube,x[...,3],x[...,3]*ramp);rows.append(x)
    Image.fromarray(np.vstack(rows)).save(f'{OUT}/{n}-under.webp',quality=82,method=6)
    # the shadow on its own: red says when the line passes, green how dark it is
    d=rd(n,'top');m=d[...,0]>=0;w=blur(m.astype(float),45);s=blur(np.where(m,(d[...,0]*L-S0)/span,0),45)/np.maximum(w,1e-6)
    s=np.where(w<1e-4,np.where(np.arange(W)[None]<W/2,0,1),s);s=blur(s,12)
    dark=np.array(Image.open(f's2c-{n}-shade.png').convert('RGBA'))[...,3]/255
    print('shade max',dark.max());o=np.stack([np.clip(s,0,1)*255,np.clip(blur(dark,1.5)*4,0,1)*255,dark*0],-1).round().astype('uint8')
    Image.fromarray(o).resize((480,127),Image.LANCZOS).save(f'{OUT}/{n}-shade.png',optimize=True)
    # where the tip is, as fractions of the picture, at even steps along the visible line
    K=160;t=np.linspace(S0/L,S1/L,K+1)*N;i=np.arange(N+1)
    path=[[round(float(np.interp(v,i,P[:,0])/2880),3),round(float(np.interp(v,i,P[:,1])/760),3)] for v in t]
    X=np.array(path)[:,0]
    st=lambda x:round(float((len(X)-1-np.argmax(X[::-1]<=x))/K),4)
    meta[n]=dict(length=round(span),path=path,join=st(1500/2880),thirds=[st(1/3),st(2/3)])
    print(n,meta[n]['length'],meta[n]['join'],meta[n]['thirds'])
json.dump(meta,open('meta.json','w'),separators=(',',':'))
