"use strict";
class Techo extends AudioWorkletProcessor{
 constructor(){super();this.n=Math.max(16,Math.round(sampleRate*.0015));this.buf=[new Float32Array(this.n),new Float32Array(this.n)];this.i=0;this.g=1;this.ceil=.84;this.rel=1-Math.exp(-1/(.09*sampleRate));this.atk=1-Math.exp(-1/(.00025*sampleRate));this.dqI=new Float64Array(this.n+2);this.dqV=new Float32Array(this.n+2);this.dh=0;this.dt=1;this.dqI[0]=-1;this.dqV[0]=1;this.t=0}
 process(inp,out){const I=inp[0],O=out[0];if(!I||!I.length||!O||!O.length)return true;const L=I[0],R=I.length>1?I[1]:I[0],oL=O[0],oR=O.length>1?O[1]:null,n=this.n,cap=n+2;
  for(let k=0;k<L.length;k++){const a=this.buf[0][this.i],b=this.buf[1][this.i],x0=this.buf[0][(this.i+n-1)%n],y0=this.buf[1][(this.i+n-1)%n],xm=this.buf[0][(this.i+n-2)%n],ym=this.buf[1][(this.i+n-2)%n];this.buf[0][this.i]=L[k];this.buf[1][this.i]=R[k];
   let pk=Math.max(Math.abs(L[k]),Math.abs(R[k]));
   if(Math.max(pk,Math.abs(xm),Math.abs(x0),Math.abs(L[k+1]||0),Math.abs(ym),Math.abs(y0),Math.abs(R[k+1]||0))>.67)for(const t of[.25,.5,.75]){const u=Math.abs(.5*((2*x0)+(-xm+L[k])*t+(2*xm-5*x0+4*L[k]-(L[k+1]||0))*t*t+(-xm+3*x0-3*L[k]+(L[k+1]||0))*t*t*t)),v=Math.abs(.5*((2*y0)+(-ym+R[k])*t+(2*ym-5*y0+4*R[k]-(R[k+1]||0))*t*t+(-ym+3*y0-3*R[k]+(R[k+1]||0))*t*t*t));if(u>pk)pk=u;if(v>pk)pk=v}
   const nd=pk>this.ceil?this.ceil/pk:1;this.i=(this.i+1)%n;
   while(this.dt>this.dh&&this.dqV[(this.dt-1)%cap]>=nd)this.dt--;
   this.dqI[this.dt%cap]=this.t;this.dqV[this.dt%cap]=nd;this.dt++;
   while(this.dqI[this.dh%cap]<=this.t-n)this.dh++;
   const m=this.dqV[this.dh%cap];this.t++;
   this.g=m<this.g?this.g+(m-this.g)*this.atk:this.g+(m-this.g)*this.rel;oL[k]=a*this.g;if(oR)oR[k]=b*this.g}
  return true}}
registerProcessor("lyr-techo",Techo);
