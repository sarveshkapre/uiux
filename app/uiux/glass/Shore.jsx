import {useEffect, useRef} from 'react';
import {usePlayback} from '../gallery/motion';

// Sample our coastal photograph in water coordinates. Only the wet part of the
// shore moves. Distort the image at the curved edges, leaving the type crisp.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D coast;
uniform float t, progress, selection, stretch;
in vec2 uv;
out vec4 color;

vec2 bend(vec2 p, float left, float right, float depth) {
  vec2 v=p-vec2(clamp(p.x,left+.08,right-.08),.12);
  float d=length(v);
  float rim=smoothstep(.045,.074,d)*(1.-smoothstep(.074,.081,d));
  return v*rim*depth;
}
void main(){
  vec2 p=uv*vec2(1.,1./1.68);
  float end=.76-.56*progress;
  float x=.13+.18*selection;
  vec2 lens=bend(p,.04,end,.26)+bend(p,end+.04,.96,.26);
  lens+=bend(p,x-.09*(1.+stretch),x+.09*(1.+stretch),.18)*(1.-progress);
  p-=lens;
  float y=1.-1.68*p.y;
  float swell=sin(t*1.32+.68*p.x)+.22*sin(t*2.6-7.*p.x)+.08*sin(t*4.2+18.*p.x);
  float wet=1.-smoothstep(.71,.99,y);
  float shore=.20+.76*y+wet*(.083*swell+.004*sin(90.*y-2.*t+9.*p.x));
  float along=.04+.92*(1.-p.x)+wet*.009*sin(45.*y+1.7*t);
  vec3 c=texture(coast,vec2(shore,along)).rgb;
  float sand=smoothstep(.665,.79,shore);
  c=mix(c*vec3(.95,1.04,1.21)+vec3(.04,.04,.08),mix(c,vec3(.94,.94,.96),.62),sand);
  color=vec4(c,1.);
}`;

function shoreline(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false});
  if(!gl)return;
  const program=gl.createProgram();
  for(const [type,source] of [
    [gl.VERTEX_SHADER,`#version 300 es
      out vec2 uv;
      void main(){
        uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4(uv*2.-1.,0.,1.);
      }`],
    [gl.FRAGMENT_SHADER,fragment]
  ]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const uniforms=['t','progress','selection','stretch'].map(n=>gl.getUniformLocation(program,n));
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  return {
    init(photo){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo)},
    render(time,{progress,position,stretch}){
      [time,progress,position,stretch].forEach((value,i)=>gl.uniform1f(uniforms[i],value));
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose(){gl.deleteTexture(texture);gl.deleteProgram(program)}
  };
}

export default function Shore({progress,position,stretch}){
  const canvas=useRef(null), state=useRef({});
  const {rate}=usePlayback();
  useEffect(()=>{ state.current={rate,progress,position,stretch} },[rate,progress,position,stretch]);
  useEffect(()=>{
    const node=canvas.current;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const water=shoreline(node);
    if(!water)return;
    let visible=false,ready=false,frame,last,time=0;
    function draw(now){
      if(last===undefined || now-last>=31){
        time+=last===undefined?0:Math.min(80,now-last)*state.current.rate/1000;
        last=now;
        water.render(time,state.current);
      }
      frame=requestAnimationFrame(draw);
    }
    function update(){
      cancelAnimationFrame(frame);
      last=undefined;
      node.hidden=reduced.matches;
      if(visible&&ready&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    observer.observe(node.parentElement);
    const image=new Image();
    image.onload=()=>{water.init(image);ready=true;update()};
    image.src='/uiux/beach.jpg';
    reduced.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    return ()=>{
      observer.disconnect();
      image.onload=null;
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
      water.dispose();
    };
  },[]);
  return <canvas className="lk-water" ref={canvas} width="672" height="400" aria-hidden="true"/>;
}
