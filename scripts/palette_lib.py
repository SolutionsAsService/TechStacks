# colour maths for scripts/palette.py: LCH/Lab/WCAG helpers
import math, itertools, json
def lch2rgb(L,C,h):
    a=C*math.cos(math.radians(h)); b=C*math.sin(math.radians(h))
    fy=(L+16)/116; fx=fy+a/500; fz=fy-b/200
    f=lambda t: t**3 if t**3>0.008856 else (t-16/116)/7.787
    X=0.95047*f(fx); Y=f(fy); Z=1.08883*f(fz)
    r= 3.2406*X-1.5372*Y-0.4986*Z; g=-0.9689*X+1.8758*Y+0.0415*Z; bb=0.0557*X-0.2040*Y+1.0570*Z
    ge=lambda c: 12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055
    rgb=[max(0,min(1,ge(c))) for c in (r,g,bb)]
    return rgb
def hexof(rgb): return '#%02X%02X%02X'%tuple(round(c*255) for c in rgb)
def lab(rgb):
    lin=lambda c: c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
    r,g,b=[lin(c) for c in rgb]
    X=(0.4124*r+0.3576*g+0.1805*b)/0.95047; Y=0.2126*r+0.7152*g+0.0722*b; Z=(0.0193*r+0.1192*g+0.9505*b)/1.08883
    f=lambda t: t**(1/3) if t>0.008856 else 7.787*t+16/116
    return (116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z)))
def lum(rgb):
    lin=lambda c: c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
    r,g,b=[lin(c) for c in rgb]; return 0.2126*r+0.7152*g+0.0722*b
def cr(a,b):
    la,lb=lum(a),lum(b); 
    if la<lb: la,lb=lb,la
    return (la+0.05)/(lb+0.05)
def hx(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
def dE(a,b): return math.dist(lab(a),lab(b))
