/* Prepara en el propio móvil el vídeo de un anuncio que no viene listo: lo abre venga como venga, deja elegir el trozo y el encuadre
   y lo convierte en MP4 H.264 de 1440 × 720. Solo se descarga cuando hace falta. No se sube nada hasta publicar. */
import {Input,Output,Conversion,ALL_FORMATS,BlobSource,Mp4OutputFormat,BufferTarget,CanvasSink,canEncodeAudio,canEncodeVideo,aac} from "./mb.js";
export async function abre(f,F){
 const inp=new Input({source:new BlobSource(f),formats:ALL_FORMATS}),v=await inp.getPrimaryVideoTrack().catch(()=>null);
 if(!v)throw Error("nada");
 if(!await v.canDecode())throw Error("codec:"+(v.codec||"?"));
 if(!await canEncodeVideo("avc",{width:F.w,height:F.h,bitrate:2e6}))throw Error("viejo");
 const a=await inp.getPrimaryAudioTrack().catch(()=>null),t0=Math.max(0,await v.getFirstTimestamp()),dur=await v.computeDuration()-t0,w=v.displayWidth,h=v.displayHeight;
 if(!(dur>.5)||!w||!h)throw Error("nada");
 const r=F.w/F.h,cw=Math.min(w,h*r),ch=Math.min(h,w/r),par=n=>Math.max(2,Math.floor(n/2)*2);
 const caja=(x,y)=>({left:Math.round((w-cw)*x),top:Math.round((h-ch)*y),width:par(cw),height:par(ch)});
 const chico=new CanvasSink(v,{width:Math.round(96*Math.min(1,w/h)),height:Math.round(96*Math.min(1,w/h)*h/w),fit:"fill",poolSize:0});
 let vivo=null;
 return {dur,w,h,cod:({avc:"H.264",hevc:"HEVC",vp9:"VP9",vp8:"VP8",av1:"AV1"})[v.codec]||String(v.codec).toUpperCase(),mueveX:w-cw>4,mueveY:h-ch>4,
  /* fotogramas para la franja, según van saliendo */
  async tira(n,pon){let i=0;for await(const c of chico.canvasesAtTimestamps(Array.from({length:n},(_,k)=>t0+dur*(k+.5)/n))){if(c&&pon(c.canvas,i)===false)return;i++}},
  async cuadro(s){const e=Math.min(1,960/w),k=new CanvasSink(v,{width:par(w*e),height:par(h*e),fit:"fill"}),c=await k.getCanvas(t0+Math.min(s,dur-.05));return c&&c.canvas},
  para(){vivo&&vivo.cancel().catch(()=>{})},
  async convierte({ini,len,x,y,entero},prog){const corte=entero?{fit:"contain"}:{crop:caja(x,y),fit:"fill"},fin=t0+ini+len;let son=false,audio={discard:true};
   if(a&&await a.canDecode().catch(()=>false)){try{if(!await canEncodeAudio("aac"))await aac();if(await canEncodeAudio("aac")){son=true;audio={codec:"aac",bitrate:128e3,numberOfChannels:2,sampleRate:48000,forceTranscode:true}}}catch(e){}}
   const st=await v.computePacketStats(90).catch(()=>null);let br=Math.min(5e6,(F.mb*.93*8388608/len-(son?14e4:0))*.92),blob;
   for(let k=0;k<3;k++,br*=.72){const out=new Output({format:new Mp4OutputFormat({fastStart:"in-memory"}),target:new BufferTarget()});
    const c=await Conversion.init({input:inp,output:out,trim:{start:t0+ini,end:fin},showWarnings:false,tags:{},video:q=>q.id===v.id?{codec:"avc",...corte,width:F.w,height:F.h,allowTransformationMetadata:false,forceTranscode:true,bitrate:Math.round(br),...(st&&st.averagePacketRate>31?{frameRate:30}:{})}:{discard:true},audio:q=>a&&q.id===a.id?audio:{discard:true}});
    if(!c.isValid)throw Error("conv");
    son=son&&!!a&&!c.discardedTracks.some(d=>d.track.id===a.id);
    vivo=c;c.onProgress=p=>prog(Math.min(.99,p));try{await c.execute()}finally{vivo=null}blob=new Blob([out.target.buffer],{type:"video/mp4"});if(blob.size<=F.mb*1048576)break}
   if(blob.size>F.mb*1048576)throw Error("peso");
   const k=new CanvasSink(v,{...corte,width:1080,height:540}),g=await k.getCanvas(t0+ini+Math.min(.6,len/3)),cv=document.createElement("canvas");cv.width=1080;cv.height=540;const q=cv.getContext("2d");q.fillStyle="#1c0f08";q.fillRect(0,0,1080,540);if(g)q.drawImage(g.canvas,0,0);
   const poster=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",.84));return {f:blob,poster,seg:len,son,mudo:!!a&&!son}},
  cierra(){try{inp.dispose()}catch(e){}}}}
