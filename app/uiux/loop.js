export function loop(n,offset=0){
 const ac=new AudioContext(),rate=ac.sampleRate,beat=[.44,.36,.52][n];
 const buffer=ac.createBuffer(1,Math.round(rate*beat*16),rate),data=buffer.getChannelData(0);
 for(let k=0;k<16;k++){
  const hz=[220,196,165][n]*2**([0,7,12,16,2,9,14,19,-3,4,9,12,-5,2,7,14][k]/12);
  for(let i=0;i<rate*beat*4;i++){
   const s=i/rate,p=2*Math.PI*hz*s;
   data[(Math.round(k*rate*beat)+i)%data.length]+=.1*Math.min(s*80,1)*Math.exp(-4*s)*(Math.sin(p)+.22*Math.sin(p*2.003)+(k%4?0:Math.sin(p/2)));
  }
 }
 const source=ac.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(ac.destination);source.start(0,offset%buffer.duration);
 return ac;
}
