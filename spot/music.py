import numpy as np,wave
rng=np.random.default_rng(16)
F=48000
for z in range(1):
 y=np.zeros(F*20)
 def sound(at,d,n,amp,kind):
  i=int(at*F);t=np.arange(min(int(d*F),len(y)-i))/F
  f=440*2**((n-69)/12);u=2*np.pi*f*t
  e=np.minimum(1,t/.004)*np.exp(-t*5/d)*np.minimum(1,(d-t)/.02)
  a=np.sin(u)+.36*np.sin(2.002*u)+.13*np.sin(3*u)
  if kind=='pluck':a+=.22*np.sin(4*u)*np.exp(-t*42)
  if kind=='kick':a=np.sin(2*np.pi*(55*t+1.55*(1-np.exp(-t*44))))
  if kind=='pop':a=np.sin(u*(.68+2*t))
  if kind=='tick':a=np.diff(rng.normal(size=len(t)+1))*.4
  if kind=='air':a=np.convolve(rng.normal(size=len(t)),np.ones(14)/5,'same')*np.sin(np.pi*t/d)**2;e=1
  y[i:i+len(t)]+=a*e*amp
 for k in range(7):
  root=[50,55,45,50,55,45,50][k]+[0,3,-2][z];start=k*3
  for j in range(8):
   at=start+j*.375
   if at>19.6:continue
   if j%4 in [0,3]:sound(at,.23,40,.19,'kick')
   sound(at+.19,.09,0,.058,'tick')
   if j%2==0:sound(at,.46,root-12+(7 if j==2 else 0),.16,'bass')
   if j%4 in [1,3]:
    for n in [7,12,16]:sound(at,.19,root+n,.056,'pluck')
   m=[[12,16,19,None,21,19,None,16],[19,None,16,14,12,None,19,None],[16,19,21,None,19,16,14,None],[12,None,19,16,14,None,12,None]][(k+z)%3 if k<6 else 3][j]
   if m!=None:sound(at,.57,root+m+12,.113,'pluck')
  if k:sound(start-.24,.24,0,.1,'air')
  sound(start+.04,.155,75,.12,'pop')
  if k in [1,2]:sound(start+.23,.16,82,.09,'pop')
 for j in [0,.15]:sound(18.02+j,.85,86+z,.066,'bell')
 y[-12000:]*=np.linspace(1,0,12000)
 with wave.open('bed%d.wav'%z,'wb') as w:w.setparams((1,2,F,0,'NONE',''));w.writeframes((y/np.max(abs(y))*25000).astype('<i2').tobytes())
