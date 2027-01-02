"use strict";
class Techo extends AudioWorkletProcessor{
 constructor(){super();this.n=Math.max(16,Math.round(sampleRate*.0015));this.buf=[new Float32Array(this.n),new Float32Array(this.n)];this.need=new Float32Array(this.n).fill(1);this.i=0;this.g=1;this.ceil=.84;this.rel=1-Math.exp(-1/(.09*sampleRate));this.atk=1-Math.exp(-1/(.00025*sampleRate))}
 process(inp,out){const I=inp[0],O=out[0];if(!I||!I.length||!O||!O.length)return true;const L=I[0],R=I.length>1?I[1]:I[0],oL=O[0],oR=O.length>1?O[1]:null;
  for(let k=0;k<L.length;k++){const a=this.buf[0][this.i],b=this.buf[1][this.i],x0=this.buf[0][(this.i+this.n-1)%this.n],y0=this.buf[1][(this.i+this.n-1)%this.n],xm=this.buf[0][(this.i+this.n-2)%this.n],ym=this.buf[1][(this.i+this.n-2)%this.n];this.buf[0][this.i]=L[k];this.buf[1][this.i]=R[k];
   let pk=Math.max(Math.abs(L[k]),Math.abs(R[k]));
   for(const t of[.25,.5,.75]){const u=Math.abs(.5*((2*x0)+(-xm+L[k])*t+(2*xm-5*x0+4*L[k]-(L[k+1]||0))*t*t+(-xm+3*x0-3*L[k]+(L[k+1]||0))*t*t*t)),v=Math.abs(.5*((2*y0)+(-ym+R[k])*t+(2*ym-5*y0+4*R[k]-(R[k+1]||0))*t*t+(-ym+3*y0-3*R[k]+(R[k+1]||0))*t*t*t));if(u>pk)pk=u;if(v>pk)pk=v}
   this.need[this.i]=pk>this.ceil?this.ceil/pk:1;this.i=(this.i+1)%this.n;
   let m=1;for(let j=0;j<this.n;j++)if(this.need[j]<m)m=this.need[j];
   this.g=m<this.g?this.g+(m-this.g)*this.atk:this.g+(m-this.g)*this.rel;oL[k]=a*this.g;if(oR)oR[k]=b*this.g}
  return true}}
registerProcessor("lyr-techo",Techo);
