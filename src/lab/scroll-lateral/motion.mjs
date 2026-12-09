// Slans Lab 02. All coordinates use a 600-unit design width.
// Copia de assets-origen/portfolioslans/motion.mjs con un cambio pedido (2026-12-09):
// las escenas están quietas salvo la activa (cursor encima, o tocada en táctil);
// tocar otra suelta la anterior. Cambios en particles() (sin dispersión en reposo),
// attach() y mountSlans(). liquid() queda igual al original.
// Rendimiento (2026-12-09): grain() reutiliza el patrón; particles() estampa el texto
// desde sprites en vez de fillText; glass() hace las mismas cuentas con lo invariante
// precalculado, sin recorrer zonas que siempre quedan vacías y con el fondo a 1/4 de
// resolución; ink() desenfoca cada impresión una vez y después solo la estampa; cada escena
// limita la resolución de su lienzo a lo que aprovecha y su uso del hilo principal (ver attach).
// 2026-12-09: se suman stamp() (SLANS STUDIO.) y light() (firma de luz) de
// assets-origen/masportfolio/motion.mjs; las otras cuatro escenas no cambian.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=x=>{x=clamp(x);return x*x*(3-2*x)},tau=Math.PI*2;
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
export function trimLogo(img,crop=1){
 const w=640,h=Math.max(1,Math.round(w*img.height/img.width*crop)),c=surface(w,h),g=ctx(c);
 g.drawImage(img,0,0,w,w*img.height/img.width);const a=g.getImageData(0,0,w,h).data;
 let l=w,r=0,t=h,b=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>48){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 if(r<=l||b<=t)throw Error('La firma está vacía');
 const out=surface(r-l+1,b-t+1);ctx(out).drawImage(c,-l,-t);return out
}
function tint(img,color){const c=surface(img.width,img.height),g=ctx(c);g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c}
function fit(g,img,x,y,w,h,angle=0,alpha=1){const s=Math.min(w/img.width,h/img.height);g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=alpha;g.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s);g.restore()}
function texture(w,h,seed){const c=surface(w,h),g=ctx(c),p=g.createImageData(w,h),rand=random(seed);for(let i=0;i<p.data.length;i+=4){let n=rand()*255;p.data[i]=p.data[i+1]=p.data[i+2]=n;p.data[i+3]=255}g.putImageData(p,0,0);return c}
const patterns=new WeakMap();
function grain(g,img,h,a){let byImg=patterns.get(g);if(!byImg)patterns.set(g,byImg=new Map());let pat=byImg.get(img);if(!pat)byImg.set(img,pat=g.createPattern(img,'repeat'));g.save();g.globalAlpha=a;g.fillStyle=pat;g.fillRect(0,0,600,h);g.restore()}
function particles(mark){
 const mask=surface(480,480),m=ctx(mask);fit(m,mark,240,240,444,432);const a=m.getImageData(0,0,480,480).data,rand=random(442),dots=[];
 for(let y=0;y<480;y+=5.4)for(let x=(Math.round(y/5.4)%2)*12;x<480;x+=26){
  let hit=0;for(let dx=-12;dx<=12;dx+=2)if(x+dx>=0&&x+dx<480)hit+=a[(Math.floor(y)*480+Math.floor(x+dx))*4+3]/255;
  if(hit<1.1)continue;
  dots.push([x-240,y-240,rand()*600-300,rand()-.5,rand()*tau,clamp(hit/8,.38,1)])
 }
 // "SLANS STUDIO." en bold 8px (antes "slans studios"; pedido del usuario 2026-12-09) se rasteriza una vez por color y se estampa con drawImage:
 // mil fillText por cuadro eran lo más caro de la página. El sprite se hace a la escala real
 // del lienzo (K px por unidad) para que se vea como el texto dibujado y no se afine al achicarlo.
 // Los sprites van en lienzos de CPU (ctx): estampados desde lienzos de GPU, Chrome terminaba
 // leyéndolos de vuelta en cada cuadro y la escena caía a 5–8 FPS a partir de la segunda vez.
 const label='SLANS STUDIO.',font='bold 8px Arial, sans-serif',probe=surface(1,1).getContext('2d');probe.font=font;
 const TW=probe.measureText(label).width,sets=new Map();
 function spritesFor(K){
  const SP=Math.max(.5,Math.round(K*4)/4);let set=sets.get(SP);if(set)return set;
  const SW=Math.ceil((TW+4)*SP),SH=Math.ceil(14*SP);set={SP,SW,SH};
  for(const color of ['#fff5ff','#c0a4ff','#9061fa']){const c=surface(SW,SH),q=ctx(c);q.scale(SP,SP);q.font=font;q.textAlign='center';q.textBaseline='middle';q.fillStyle=color;q.fillText(label,SW/SP/2,SH/SP/2);set[color]=c}
  sets.set(SP,set);return set
 }
 return (g,h,s)=>{
  g.fillStyle='#090810';g.fillRect(0,0,600,h);const scale=Math.min(1.19,h/530),form=1;// En reposo la firma queda armada (antes se dispersaba sola con el tiempo).
  const K=g.getTransform().a,sp=spritesFor(K),SP=sp.SP,ox=sp.SW/2,oy=sp.SH/2;
  let nearest=Infinity,highlight;
  for(const [u,v,bx,by,ph,alpha] of dots){
   const f=smooth(form+.07*Math.sin(ph)),x=300+mix(bx,u*scale,f)+Math.sin(s.t+ph)*(2+8*(1-f)),y=h/2+mix(by*h,v*scale,f)+Math.cos(s.t+ph)*(1+7*(1-f));
   const dx=x-s.x*600,dy=y-s.y*h,d=Math.hypot(dx,dy)||1,push=s.e*Math.exp(-d*d/11500),jump=push*100;
   if(d<nearest){nearest=d;highlight=[x,y]}
   // Igual que translate + rotate + fillText con ancho máximo (que comprime en horizontal).
   const rot=(1-f)*.28*Math.sin(ph)+push*.5*Math.sin(ph),cs=Math.cos(rot)*K/SP,sn=Math.sin(rot)*K/SP,q=Math.min(1,(mix(72,29*scale,f)+push*34)/TW);
   g.globalAlpha=alpha*(.69+.31*f);g.setTransform(cs*q,sn*q,-sn,cs,K*(x+dx/d*jump),K*(y+dy/d*jump));
   g.drawImage(sp[push>.2?'#fff5ff':Math.sin(ph+s.t*.32)>.15?'#c0a4ff':'#9061fa'],-ox,-oy)
  }
  g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle';
  if(highlight&&s.e>.02){
   const f=smooth(s.e),x=mix(highlight[0],clamp(s.x*600,90,510),f),y=mix(highlight[1],clamp(s.y*h,30,h-30),f);
   g.save();g.globalAlpha=f;g.textAlign='center';g.font='bold '+(8+16*f)+'px Arial, sans-serif';g.shadowColor='#090810';g.shadowBlur=8;g.fillStyle='#f5edff';g.fillText(label,x,y,166);g.restore()
  }
 }
}
function liquid(mark){
  // The signature is not painted on top of the drop: it is a clear flaw inside the black material.
  // Built once (static shape): a see-through purple cut with a lit lower lip and a shadowed upper lip.
  const BW=244,BH=162,LW=BW*2,LH=BH*2,lc=surface(LW,LH),lg=ctx(lc);fit(lg,mark,LW/2,LH/2,LW,LH);
  const field=r=>{const v=surface(LW,LH),b=ctx(v);b.filter='blur('+r+'px)';b.drawImage(lc,0,0);const d=b.getImageData(0,0,LW,LH).data,o=new Float32Array(LW*LH);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]/255;return o};
  const core=field(.7),soft=field(3.4),flaw=surface(LW,LH),fg=ctx(flaw),fp=fg.createImageData(LW,LH),fd=fp.data;
  for(let y=1;y<LH-1;y++)for(let x=1;x<LW-1;x++){
   const i=y*LW+x,k=i*4,gx=soft[i+1]-soft[i-1],gy=soft[i+LW]-soft[i-LW],m=Math.hypot(gx,gy),edge=clamp(m*5.2);
   if(core[i]<.01&&edge<.02){fd[k+3]=0;continue}
   // Gradient points into the cut; light comes from the upper left, so the far wall catches it.
   const lum=m>1e-4?(-.63*gx-.77*gy)/m:0,up=Math.max(0,lum)*edge,down=Math.max(0,-lum)*edge,depth=.5+.5*soft[i];
   fd[k]=clamp((153+102*up*.9-110*down*.7+6*depth)/255)*255;
   fd[k+1]=clamp((132+110*up*.9-92*down*.7+4*depth)/255)*255;
   fd[k+2]=clamp((234+21*up*.9-120*down*.6)/255)*255;
   fd[k+3]=255*clamp(core[i]+edge*.55)
  }
  fg.putImageData(fp,0,0);
  const tmp=surface(LW,LH),tg=ctx(tmp),c=surface(244,244),g=ctx(c);
  return (out,h,s)=>{
   const W=c.width,H=Math.max(1,Math.round(h*W/600));if(c.height!==H)c.height=H;
   const p=g.createImageData(W,H),a=p.data,scale=Math.min(1,h/680),join=smooth(s.e),cx=300+(s.x-.5)*194*join,cy=h/2+(s.y-.5)*Math.min(240,h*.36)*join;
   const balls=[[0,0,104+54*join]];
   for(let j=0;j<6;j++){
    const ph=j*tau/6+s.t*.19,r=(198+18*Math.sin(s.t*.94+j*4))*(1-smooth((join-j*.035)/.82));
    balls.push([Math.cos(ph)*r,Math.sin(ph)*r*1.12,(34+13*(1+Math.sin(j*7.7+s.t*.5)))*(1-.16*join)])
   }
   for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
    let X=(x*600/W-cx)/scale,Y=(y*600/W-cy)/scale,d=1e4,nx=0,ny=0;
    for(let j=0;j<7;j++){const b=balls[j],dx=X-b[0],dy=Y-b[1],len=Math.sqrt(dx*dx+dy*dy)||.001,v=len-b[2],f=clamp(.5+.5*(d-v)/41);d=mix(d,v,f)-41*f*(1-f);nx=mix(nx,dx/len,f);ny=mix(ny,dy/len,f)}
    const rim=Math.exp(-Math.abs(d)/5),halo=Math.exp(-Math.abs(d)/42),inside=smooth(.5-d/3.3),z=Math.exp(Math.min(0,d)/52),light=clamp((-.63*nx-.77*ny)*z),glint=Math.pow(light,6),wave=.5+.5*Math.sin(X*.014+Y*.019+s.t*1.4+2*ny*z),shine=Math.pow(wave,4),edge=rim*(.4+.6*light);
    const gloss=4+12*shine+90*glint+edge*105,bounce=clamp(nx*.6+ny*.8)*z*z;
    a[k]=mix(153+12*(wave-.5)-52*halo,gloss+bounce*30,inside);
    a[k+1]=mix(132+12*(wave-.5)-56*halo,gloss*.95+bounce*19,inside);
    a[k+2]=mix(234+10*(wave-.5)-48*halo,gloss+3+bounce*55,inside);a[k+3]=255
   }
   g.putImageData(p,0,0);out.drawImage(c,0,0,600,h);
   // Once the drops finish merging, the signature opens up inside the black as a clear imperfection.
   const reveal=smooth((join-.73)/.26);
   if(reveal>.004){
    tg.globalCompositeOperation='source-over';tg.clearRect(0,0,LW,LH);tg.drawImage(flaw,0,0);
    const sweep=(.5+.5*Math.sin(s.t*.55+s.x*2.4))*1.6-.3,band=tg.createLinearGradient(LW*(sweep-.22),0,LW*(sweep+.22),LH*.6);
    band.addColorStop(0,'rgba(255,255,255,0)');band.addColorStop(.5,'rgba(255,255,255,.34)');band.addColorStop(1,'rgba(255,255,255,0)');
    tg.globalCompositeOperation='source-atop';tg.fillStyle=band;tg.fillRect(0,0,LW,LH);tg.globalCompositeOperation='source-over';
    out.save();out.globalAlpha=reveal;out.drawImage(tmp,cx-BW/2*scale,cy-BH/2*scale,BW*scale,BH*scale);out.restore()
   }
  }
}
function glass(mark){
 // A softened alpha mask gives the bevel a normal at every pixel.
 const N=384,c=surface(N,N),g=ctx(c);fit(g,mark,N/2,N/2,N*.80,N*.80);const raw=g.getImageData(0,0,N,N).data;
 function blur(radius){const v=surface(N,N),b=ctx(v);b.filter='blur('+radius+'px)';b.drawImage(c,0,0);return b.getImageData(0,0,N,N).data}
 const soft=blur(7),wide=blur(21),edge=blur(1.6),dst=surface(N,N),dc=ctx(dst),p=dc.createImageData(N,N),a=p.data;
 // Invariantes del bucle de píxeles: radio (×42) y sin(x·.27) de cada punto.
 const R42=new Float32Array(N*N),sinX=new Float32Array(N),rowSin=new Float32Array(N),rowBand=new Float32Array(N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)R42[y*N+x]=Math.hypot(x/N-.5,y/N-.5)*42;
 for(let x=0;x<N;x++)sinX[x]=Math.sin(x*.27);
 // El desplazamiento de muestreo nunca pasa de 12 px en x ni de 9 en y: fuera del contorno
 // de la forma (más ese margen) el píxel siempre queda transparente y no se recorre.
 const filled=new Int16Array(N*2).fill(-1);
 for(let y=0;y<N;y++){let l=N,r=-1;for(let x=0;x<N;x++){const i=(y*N+x)*4+3;if(raw[i]||wide[i]||edge[i]){if(x<l)l=x;r=x}}if(r>=0){filled[y*2]=l;filled[y*2+1]=r}}
 // Fondo (degradado + dos charcos de luz): son gradientes suaves, se pintan a 1/4 de
 // resolución en un lienzo aparte y se estiran; a tamaño completo eran el mayor costo de la escena.
 const BQ=.25,bgc=surface(Math.ceil(600*BQ),1),bgg=bgc.getContext('2d');
 const span=new Int16Array(N*2);
 for(let y=0;y<N;y++){let l=N,r=-1;for(let j=Math.max(0,y-10);j<=Math.min(N-1,y+10);j++)if(filled[j*2+1]>=0){l=Math.min(l,filled[j*2]);r=Math.max(r,filled[j*2+1])}span[y*2]=Math.max(1,l-13);span[y*2+1]=r<0?0:Math.min(N-2,r+13)}
 return (out,h,s)=>{
  const near=i=>Math.max(0,1-Math.abs(s.mode-i));
  const t=s.t,dx=s.x-.5,dy=s.y-.5,mode=s.mode,press=s.press,dim=Math.min(580,h*.72);
  const bh=Math.max(1,Math.ceil(h*BQ));if(bgc.height!==bh)bgc.height=bh;bgg.setTransform(BQ,0,0,BQ,0,0);
  const bg=bgg.createRadialGradient(300,h*.38,10,300,h*.38,460);bg.addColorStop(0,'#05374a');bg.addColorStop(.52,'#041322');bg.addColorStop(1,'#020711');bgg.fillStyle=bg;bgg.fillRect(0,0,600,h);
  // Moving pools of light remain visible through the translucent controls.
  for(const [x,y,color] of [[140+mode*92+dx*42,h*.86,'rgba(0,195,205,.29)'],[460-mode*68,h*.98,'rgba(30,96,226,.27)']]){
   const pool=bgg.createRadialGradient(x,y,0,x,y,205);pool.addColorStop(0,color);pool.addColorStop(1,'rgba(0,30,76,0)');bgg.fillStyle=pool;bgg.fillRect(0,0,600,h)
  }
  out.drawImage(bgc,0,0,bgc.width,bh,0,0,600,bh/BQ);
  const n1=near(1),n2=near(2),n3=near(3),t3=t*3,angle=t*.67+dx*4,ca=Math.cos(angle),sa=Math.sin(angle),bandC=.24*Math.sin(t*.8)+dy*.53+dx*.3,m14=mode*1.4;
  for(let y=1;y<N-1;y++){const v=y/N-.5;rowSin[y]=n3*Math.sin(y*.05+t)*6;rowBand[y]=v*.62+.07*Math.sin(v*14+t)+bandC}
  for(let y=1;y<N-1;y++){
   const v=y/N-.5,l=span[y*2],r=span[y*2+1],rs=rowSin[y],rb=rowBand[y],pv=press*18*v;
   for(let x=1;x<N-1;x++){
    const k=4*(y*N+x);
    if(x<l||x>r){a[k+3]=0;continue}
    const u=x/N-.5,wave=Math.sin(R42[y*N+x]-t3),warp=n1*sinX[x]*4+n2*wave*5+rs;
    const ix=clamp(Math.round(x+warp+press*12*wave*u),1,N-2),iy=clamp(Math.round(y+pv*wave),1,N-2),i=(iy*N+ix)*4+3,rw=raw[i],gw=wide[i],eg=edge[i];
    if(!rw&&!gw&&!eg){a[k+3]=0;continue}
    const alpha=rw/255,glow=gw/255,bevel=soft[i]/255;
    const nx=(soft[i-4]-soft[i+4])/24,ny=(soft[i-4*N]-soft[i+4*N])/24;
    const light=nx*ca+ny*sa,band=u*.8+bevel*.29+rb;
    const f=.5+.5*Math.sin(13*band+m14),f2=f*f,f4=f2*f2,spec=f4*f4*f4*f2,rim=Math.abs(eg-rw)/114,lc=clamp(Math.abs(light)),l2=lc*lc,shine=l2*l2+spec*.74+rim*.8;
    const cyan=clamp(.49+.46*Math.sin(8*band+1.4)+light*.4),bloom=clamp(glow*2);
    a[k]=mix(0,1+shine*203,alpha)+rim*65;a[k+1]=mix(184,46+cyan*189+shine*174,alpha);a[k+2]=mix(234,138+cyan*106+shine*115,alpha);
    a[k+3]=255*clamp(alpha+bloom*.52+rim*.26)
   }
  }
  dc.putImageData(p,0,0);out.save();out.translate(300,h*.37);out.transform(1-.16*Math.abs(dx),dy*.17,dx*.19,1-.12*Math.abs(dy),0,0);out.rotate(dx*.19+.035*Math.sin(t));out.scale(1+.08*press,1-.14*press);out.drawImage(dst,-dim/2,-dim/2,dim,dim);out.restore()
 }
}
function ink(mark){
 const blue=tint(mark,'#0081FB'),deep=tint(mark,'#0064E0'),noise=texture(260,290,71);
 // Las impresiones desenfocadas no se filtran en el lienzo visible: cada una se desenfoca una
 // vez en un lienzo propio (mismo radio y misma escala) y en cada cuadro solo se estampa en su
 // lugar. Solo se rehace cuando cambia el radio (mientras entra o sale el efecto). Con filtros
 // en el lienzo visible, Chrome lo pasaba a un modo lento y cada movimiento del cursor costaba caro.
 const cache=new Map();
 function blurred(key,r,W,H,angle,K){
  const id=r+'|'+W+'|'+H+'|'+K,hit=cache.get(key);if(hit&&hit.id===id)return hit.canvas;
  const sc=Math.min(W/blue.width,H/blue.height),half=Math.hypot(blue.width*sc,blue.height*sc)/2+r*3+2,side=Math.ceil(half*2*K);
  // Lienzo nuevo en cada cambio de radio: uno reutilizado con filtros también caía en el modo lento.
  const canvas=surface(side,side),q=canvas.getContext('2d');q.setTransform(K,0,0,K,side/2,side/2);
  q.filter='blur('+r+'px)';fit(q,blue,0,0,W,H,angle,1);q.filter='none';
  cache.set(key,{id,canvas});return canvas
 }
 function stamp(g,canvas,x,y,alpha,K){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=alpha;g.drawImage(canvas,K*x-canvas.width/2,K*y-canvas.height/2);g.restore()}
 return (g,h,s)=>{
  g.fillStyle='#e8d9bb';g.fillRect(0,0,600,h);const e=smooth(s.e),w=Math.min(500,h*.76),a=-.18,K=g.getTransform().a;
  for(let i of [-2,2,-1,1]){
   const r=1.1+e*(6+Math.abs(i)*3);
   stamp(g,blurred(i,r,w*1.06,h*.39,a+i*.052,K),300+i*58+(s.x-.5)*24,h/2+i*h*.165,(.48-.065*Math.abs(i))*(1-.68*e),K)
  }
  stamp(g,blurred(0,3.3-2.5*e,w,h*.45,a,K),300,h/2,.36+.37*e,K);
  fit(g,deep,300,h/2,w,h*.45,a,.45+.55*e);fit(g,blue,300,h/2,w,h*.45,a,.58*e);grain(g,noise,h,.10)
 }
}
function stamp(){
  // Giant letters printed like a photocopy on paper. Hovering slides the block sideways by one step.
  const K=1.5,CAP=210,GAP=30,PAD=44,words=['SLANS','STUDIO.'],size=CAP/.716,font='900 '+size+'px "Arial Black","Helvetica Neue",Arial,sans-serif';
  const probe=ctx(surface(8,8));probe.font=font;
  const M=Math.max(...words.map(t=>probe.measureText(t).width)),BH=CAP*2+GAP+PAD*2,LW=Math.ceil((M+PAD*2)*K),LH=Math.ceil(BH*K);
  const mc=surface(LW,LH),mg=ctx(mc);mg.scale(K,K);mg.font=font;mg.fillStyle='#fff';mg.textBaseline='alphabetic';
  words.forEach((t,i)=>mg.fillText(t,PAD,PAD+CAP*(i+1)+GAP*i));
  const noiseField=(seed,blur,gain)=>{const n=texture(LW,LH,seed),v=surface(LW,LH),b=ctx(v);b.filter='blur('+blur+'px)';b.drawImage(n,0,0);const d=b.getImageData(0,0,LW,LH).data,o=new Float32Array(LW*LH);for(let i=0;i<o.length;i++)o[i]=clamp((d[i*4]/255-.5)*gain+.5);return o};
  const sm=surface(LW,LH),sg=ctx(sm);sg.filter='blur(1.6px)';sg.drawImage(mc,0,0);const m=sg.getImageData(0,0,LW,LH).data;
  const fine=noiseField(11,1.4,5),mottle=noiseField(23,9,9),blot=noiseField(37,38,14),ink=surface(LW,LH),ig=ctx(ink),ip=ig.createImageData(LW,LH),d=ip.data;
  for(let i=0;i<LW*LH;i++){
   const k=i*4,edge=smooth((m[k+3]/255+(fine[i]-.5)*.85-.34)/.3);
   if(m[k+3]<8||edge<.01){d[k+3]=0;continue}
   const dens=clamp(.8+(mottle[i]-.5)*.5+(blot[i]-.5)*.34),hole=smooth((fine[i]-.83)/.1),a=edge*clamp(dens*1.1+.1)*(1-.55*hole);
   d[k]=mix(132,64,dens);d[k+1]=mix(104,45,dens);d[k+2]=mix(156,86,dens);d[k+3]=255*a
  }
  ig.putImageData(ip,0,0);
  const ghost=tint(ink,'#b69be6'),paper=texture(200,200,91),w=LW/K,hh=LH/K,shift=Math.max(160,M-600+PAD*2);
  return (g,h,s)=>{
   g.fillStyle='#f2f0eb';g.fillRect(0,0,600,h);
   const e=smooth(s.e),off=-shift*e,y=h/2-hh/2+(s.y-.5)*14*e,blur=4*e*(1-e);
   g.save();g.globalAlpha=.32;g.drawImage(ghost,off+4,y+3,w,hh);g.restore();
   for(const k of [-1,1]){g.save();g.globalAlpha=.2*blur;g.drawImage(ink,off+k*26*blur,y,w,hh);g.restore()}
   g.drawImage(ink,off,y,w,hh);
   grain(g,paper,h,.07);
   const v=g.createRadialGradient(300,h/2,Math.min(h,600)*.35,300,h/2,Math.max(h,600)*.8);v.addColorStop(0,'rgba(60,40,20,0)');v.addColorStop(1,'rgba(60,40,20,.1)');g.fillStyle=v;g.fillRect(0,0,600,h)
  }
}
function light(mark){
  // Firma de luz (assets-origen/masportfolio/motion.mjs, 2026-12-09). Manchas de color suaves
  // recorren el trazo como una lámpara de lava; al entrar al panel el color fluye, y el brillo
  // aparece solo con el puntero exactamente sobre el trazo.
  // ── Ajustes de aspecto (tocá estos números; la lógica de abajo no hace falta tocarla) ──
  const BW=540,BH=330;        // tamaño de la firma en el panel (unidades: el panel mide 600 de ancho)
  const THICK=4.2;            // grosor extra del trazo, en px de la máscara (0 = trazo original)
  const REST_BRIGHT=.74;      // brillo del trazo sin el puntero sobre la firma (0–1)
  const REST_GLOW=1;          // resplandor alrededor del trazo sin el puntero encima (1 = original)
  const HOVER_BRIGHT=1;       // cuánto se enciende con el puntero sobre el trazo (0 = nada, 1 = original)
  const SPEED_REST=.3;        // velocidad del color sin el puntero en el panel
  const SPEED_FLOW=4.6;       // velocidad extra del color con el puntero dentro del panel
  // ─────────────────────────────────────────────────────────────────────────────
  // Rendimiento: las mismas cuentas que el original, pero el peso de cada mancha se separa en
  // x·y (precalculado por columna y fila), la rampa de color va en tabla, solo se recorren los
  // píxeles visibles del trazo y el resplandor se desenfoca a 1/4 de resolución en lienzos de
  // CPU (no con ctx.filter sobre el lienzo visible, que pasaba a Chrome a un modo lento).
  const K=1.4,LW=Math.round(BW*K),LH=Math.round(BH*K),mc=surface(LW,LH),mg=ctx(mc);
  for(let a=0;a<14;a++)fit(mg,mark,LW/2+Math.cos(a*tau/14)*THICK,LH/2+Math.sin(a*tau/14)*THICK,LW-2*THICK,LH-2*THICK);fit(mg,mark,LW/2,LH/2,LW-2*THICK,LH-2*THICK);
  const field=r=>{const v=surface(LW,LH),b=ctx(v);b.filter='blur('+r+'px)';b.drawImage(mc,0,0);const d=b.getImageData(0,0,LW,LH).data,o=new Float32Array(LW*LH);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]/255;return o};
  const core=field(.8),mid=field(5);let top=0;for(const v of mid)top=Math.max(top,v);
  const stops=[[176,172,40],[104,206,112],[138,236,226],[70,110,250],[150,70,236],[242,100,170],[244,150,64],[176,172,40]];
  const RN=2048,RAMP=new Float32Array(RN*3);
  for(let j=0;j<RN;j++){const p=j/RN*(stops.length-1),i=Math.floor(p),f=p-i,A=stops[i],B=stops[i+1];RAMP[j*3]=mix(A[0],B[0],f);RAMP[j*3+1]=mix(A[1],B[1],f);RAMP[j*3+2]=mix(A[2],B[2],f)}
  const rampAt=p=>{p-=Math.floor(p);return Math.min(RN-1,(p*RN)|0)*3};
  const list=[];for(let i=0;i<core.length;i++)if(core[i]>.012)list.push(i);
  const n=list.length,PX=new Int32Array(n),PY=new Int32Array(n),BASE=new Float32Array(n),DEP3=new Float32Array(n),DEPB=new Float32Array(n),IDX=new Int32Array(n);
  list.forEach((i,j)=>{const x=i%LW,y=(i-x)/LW,dep=Math.min(1,mid[i]/top);IDX[j]=i*4;PX[j]=x;PY[j]=y;BASE[j]=.5*(1-dep)+.3*x/LW;DEP3[j]=dep*dep*dep;DEPB[j]=.82+.18*dep});
  const lit=surface(LW,LH),lg=ctx(lit),pix=lg.createImageData(LW,LH),a=pix.data;
  for(let j=0;j<n;j++)a[IDX[j]+3]=255*clamp(core[list[j]]*1.15);
  const N=6,EX=Array.from({length:N+2},()=>new Float32Array(LW)),EY=Array.from({length:N+2},()=>new Float32Array(LH)),BC=new Float32Array((N+1)*3);
  const GK=.25,PAD=80,GW=Math.ceil((BW+PAD*2)*GK),GH=Math.ceil((BH+PAD*2)*GK),small=surface(GW,GH),sg=ctx(small),glow=surface(GW,GH),gl=ctx(glow);
  // Halo violeta del fondo: un degradado radial a tamaño completo en cada cuadro era lo más caro
  // de pintar. Se dibuja una vez (a 1/4, por alto del panel) y se estampa con su opacidad.
  const halo=surface(150,1),hg=ctx(halo);let haloH=-1;
  let phase=0,lastT=null,hit=0,lastNow=performance.now();
  return (g,h,s)=>{
   if(haloH!==h){haloH=h;halo.height=Math.max(1,Math.ceil(h/4));hg.setTransform(.25,0,0,.25,0,0);const r=hg.createRadialGradient(300,h/2,10,300,h/2,380);r.addColorStop(0,'rgba(90,70,210,1)');r.addColorStop(1,'rgba(90,70,210,0)');hg.fillStyle=r;hg.fillRect(0,0,600,h)}
   const e=smooth(s.e),t=s.t,ox=300-BW/2,oy=h/2-BH/2,cxl=(s.x*600-ox)*K,cyl=(s.y*h-oy)*K;
   if(lastT!==null)phase+=Math.max(0,t-lastT)*(SPEED_REST+SPEED_FLOW*e);lastT=t;
   // Brillo solo con el puntero exactamente sobre el trazo.
   const now=performance.now(),dw=Math.min(.1,(now-lastNow)/1000);lastNow=now;
   const px=Math.round(cxl),py=Math.round(cyl),over=e>.4&&px>=0&&py>=0&&px<LW&&py<LH&&(core[py*LW+px]>.08||mid[py*LW+px]/top>.3);
   hit+=((over?1:0)-hit)*(1-Math.exp(-dw*9));const H=hit*HOVER_BRIGHT;
   // Manchas: centros que vagan despacio y colores que rotan por la paleta (peso = ex[x]·ey[y]).
   const fill=(j,cx,cy,r,wgt,c)=>{const ex=EX[j],ey=EY[j],r2=1/(r*r);for(let x=0;x<LW;x++){const d=x-cx;ex[x]=wgt*Math.exp(-d*d*r2)}for(let y=0;y<LH;y++){const d=y-cy;ey[y]=Math.exp(-d*d*r2)}BC[j*3]=RAMP[c];BC[j*3+1]=RAMP[c+1];BC[j*3+2]=RAMP[c+2]};
   for(let j=0;j<N;j++)fill(j,LW*(.5+.48*Math.sin(phase*(.19+.047*j)+j*2.1)),LH*(.5+.46*Math.sin(phase*(.15+.039*j)+j*3.7)),LW*(.18+.06*Math.sin(phase*.31+j*1.9))*(1+.25*e),1,rampAt(j/N+phase*.018));
   const follow=1.2*e;if(follow)fill(N,cxl,cyl,LW*.14*(.4+.8*e),follow,rampAt(phase*.09));const NB=follow?N+1:N;
   // Foco cerca del cursor (gaussiana de radio 90 px), también separado en x·y.
   const spotOn=hit>.001;if(spotOn){const sx=EX[N+1],sy=EY[N+1],q=1/(2*90*90);for(let x=0;x<LW;x++){const d=x-cxl;sx[x]=Math.exp(-d*d*q)*hit}for(let y=0;y<LH;y++){const d=y-cyl;sy[y]=Math.exp(-d*d*q)}}
   const brE=REST_BRIGHT+.2*e,wH=.08+.05*H,bH=H*.12,ph2=phase*.02;
   for(let j=0;j<n;j++){
    const x=PX[j],y=PY[j];let r=0,gg=0,bb=0,wt=1e-4;
    for(let b=0;b<NB;b++){const w=EX[b][x]*EY[b][y];r+=w*BC[b*3];gg+=w*BC[b*3+1];bb+=w*BC[b*3+2];wt+=w}
    const c=rampAt(BASE[j]+ph2),m=clamp(wt*1.4),iw=1/wt;
    r=mix(RAMP[c],r*iw,m);gg=mix(RAMP[c+1],gg*iw,m);bb=mix(RAMP[c+2],bb*iw,m);
    const spot=spotOn?EX[N+1][x]*EY[N+1][y]*HOVER_BRIGHT:0;
    const white=DEP3[j]*wH+spot*.06,br=brE*DEPB[j]+bH+spot*.16,k=IDX[j];
    a[k]=Math.min(255,(r+(255-r)*white)*br);a[k+1]=Math.min(255,(gg+(255-gg)*white)*br);a[k+2]=Math.min(255,(bb+(255-bb)*white)*br)
   }
   lg.putImageData(pix,0,0);
   // Resplandor: el trazo a 1/4, desenfocado 7 y 24 unidades y sumado (como los dos blur del original).
   sg.clearRect(0,0,GW,GH);sg.drawImage(lit,PAD*GK,PAD*GK,BW*GK,BH*GK);
   gl.globalCompositeOperation='copy';gl.globalAlpha=1;gl.filter='blur('+7*GK+'px)';gl.globalAlpha=clamp((.42+.08*e)*REST_GLOW+.38*H);gl.drawImage(small,0,0);
   gl.globalCompositeOperation='lighter';gl.filter='blur('+24*GK+'px)';gl.globalAlpha=clamp((.34+.06*e)*REST_GLOW+.45*H);gl.drawImage(small,0,0);gl.filter='none';
   g.fillStyle='#050507';g.fillRect(0,0,600,h);
   g.globalAlpha=clamp(.04+.04*e+.12*H);g.drawImage(halo,0,0,150,halo.height,0,0,600,halo.height*4);g.globalAlpha=1;
   g.drawImage(lit,ox,oy,BW,BH);
   g.save();g.globalCompositeOperation='lighter';g.drawImage(glow,ox-PAD,oy-PAD,GW/GK,GH/GK);g.restore()
  }
}
export function makeScene(kind,marks){
 const draw=({wall:particles,gradient:liquid,glass,ink,stamp,light})[kind](kind==='glass'?marks.symbol:marks.signature),noise=texture(180,180,49);
 return (canvas,s)=>{const g=canvas.getContext('2d'),w=canvas.width,h=600*canvas.height/w;g.setTransform(w/600,0,0,w/600,0,0);draw(g,h,s);if(kind!=='ink'&&kind!=='stamp')grain(g,noise,h,.035)}
}

const services=['Sitios web','Tiendas Shopify','Campañas Meta Ads','Branding e identidad'];
const style=`
.sl4-tile{display:flex!important;flex-direction:column;min-height:0;position:relative;overflow:hidden;cursor:default!important}
.sl4-stage{position:relative;isolation:isolate;overflow:hidden;flex:1 1 0%;min-height:0;container-type:size;outline-offset:-4px;cursor:crosshair;touch-action:pan-x pan-y pinch-zoom}
.sl4-stage:focus-visible,.sl4-service:focus-visible{outline:2px solid #b899ff}
.sl4-stage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
.sl4-options{position:absolute;bottom:4%;left:6%;width:88%;display:grid;grid-template-columns:1fr 1fr;gap:11px}
.sl4-service{--light:25%;position:relative;isolation:isolate;overflow:hidden;appearance:none;-webkit-tap-highlight-color:transparent;font:500 clamp(11px,2.8cqw,16px)/1.15 Arial,sans-serif;letter-spacing:-.014em;color:white;text-shadow:0 1px 4px #00192b;background:linear-gradient(154deg,#ffffff28,#ffffff09 43%,#b0ddff18);border:1px solid #d5f3ff4a;border-radius:999px;padding:10px 7px;min-height:clamp(46px,7cqh,58px);cursor:pointer;backdrop-filter:blur(17px) saturate(160%);-webkit-backdrop-filter:blur(17px) saturate(160%);box-shadow:inset 0 1px 1px #ffffff55,inset 1px 0 2px #ffffff27,inset 0 -2px 4px #9edfff38,0 5px 14px #0004;transition:transform .24s cubic-bezier(.2,.8,.2,1.3),box-shadow .25s,border-color .25s}
.sl4-service::before,.sl4-service::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}
.sl4-service::before{background:radial-gradient(ellipse 45% 90% at var(--light) -24%,#ffffff93,transparent 78%),radial-gradient(ellipse 45% 52% at 83% 112%,#b2edff64,transparent)}
.sl4-service::after{padding:1px;background:linear-gradient(145deg,#fff9,transparent 34%,transparent 63%,#c7fbff99);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.sl4-service[aria-pressed=true]{color:#aff6f9}
.sl4-service{background:linear-gradient(154deg,#ffffff08,#ffffff01 43%,#b0ddff04);border-color:#d5f3ff16;box-shadow:none;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.sl4-service::before,.sl4-service::after{opacity:.09;transition:opacity .22s ease}
.sl4-service:is(.lit,:focus-visible,:active)::before,.sl4-service:is(.lit,:focus-visible,:active)::after{opacity:1}
.sl4-service:is(.lit,:focus-visible,:active){backdrop-filter:blur(17px) saturate(160%);-webkit-backdrop-filter:blur(17px) saturate(160%);background:linear-gradient(150deg,#60fff945,#01b5c72b 55%,#68c7ff38);border-color:#8cfffcc4;box-shadow:inset 0 1px 2px #fffb,inset 0 -2px 6px #58fff680,0 0 18px #00d6ff38,0 5px 12px #0004}
.sl4-service:active{transform:scale(.955);box-shadow:inset 0 2px 7px #001b3977,inset 0 -1px 4px #ffffff88,0 0 16px #13efff40}
@container (max-height:420px){.sl4-options{bottom:1%;gap:5px}.sl4-service{min-height:44px;padding:3px}}
@supports not (mask-composite:exclude){.sl4-service::after{display:none}}
@media(forced-colors:active){.sl4-service[aria-pressed=true]{outline:3px solid Highlight}}
@media(prefers-reduced-motion:reduce){.sl4-service,.sl4-service::before,.sl4-service::after{transition:none}}
`;
export function loadMark(url,crop=1){
 return new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{try{resolve(trimLogo(img,crop))}catch(e){reject(e)}};img.onerror=()=>reject(Error('No se pudo cargar '+url));img.src=url})
}
// Velocidad del corrimiento de SLANS STUDIO. al pasar el mouse (más bajo = más lento; original 3,2).
const STAMP_SPEED=1.9;
function attach(stage,kind,marks,group){
 const draw=makeScene(kind,marks),canvas=surface(1,1),ac=new AbortController(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const state={t:0,x:.5,y:.5,e:0,mode:0,press:0};let gap=32,cost=0,selected=0,tx=.5,ty=.5,hover=false,latched=false,focus=false,visible=false,paused=false,raf=0,last=0,down=null,touchAt=0;
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ac.signal,passive:false});
 stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-label',({wall:'Firma de partículas',gradient:'Gotas magnéticas',glass:'Isotipo de vidrio',ink:'Tinta sobre papel',stamp:'SLANS STUDIO. estampado sobre papel',light:'Firma hecha de luz'})[kind]+'. Usá las flechas verticales o la barra espaciadora para interactuar.');
 canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 const buttons=[];
 // Solo una escena activa por vez: tomar esta suelta la que estaba tomada.
 const self={release(){latched=false;wake()}};
 function claim(){if(group.current&&group.current!==self)group.current.release();group.current=self}
 function setLatched(v){latched=v;if(v)claim();else if(group.current===self)group.current=null;wake()}
 function select(i,press=true){selected=i;state.press=press&&!reduce.matches?1:0;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));wake()}
 if(kind==='glass'){
  const menu=document.createElement('div');menu.className='sl4-options';stage.append(menu);
  services.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.className='sl4-service';b.textContent=name;menu.append(b);buttons.push(b);on(b,'pointermove',ev=>{const r=b.getBoundingClientRect();b.style.setProperty('--light',100*clamp((ev.clientX-r.left)/r.width)+'%')});let timer,over=false,kindOf='';
  on(b,'pointerdown',ev=>{kindOf=ev.pointerType});
  on(b,'pointerleave',()=>{over=false;b.classList.remove('lit');b.style.removeProperty('--light')});
  on(b,'pointerenter',ev=>{if(ev.pointerType==='mouse'){over=true;b.classList.add('lit');select(i)}});
  on(b,'click',()=>{if(kindOf&&kindOf!=='mouse')setLatched(true);kindOf='';select(i);b.classList.add('lit');clearTimeout(timer);timer=setTimeout(()=>{if(!over)b.classList.remove('lit')},430)});
  ac.signal.addEventListener('abort',()=>clearTimeout(timer));on(b,'focus',()=>select(i))});select(0,false)
 }
 function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(!visible||document.hidden)return;
  if(last&&now-last<gap){wake();return}
  const dt=Math.min(Math.max(.075,gap/900),(now-last)/1000);last=now;
  const active=hover||focus||latched||!!(down&&down.mouse),auto=!paused&&!reduce.matches&&active;
  if(auto)state.t+=dt;
  const k=reduce.matches?1:1-Math.exp(-dt*7),target=active?1:0;
  const x=active?tx:.5,y=active?ty:.5;
  state.mode=mix(state.mode,selected,k);state.x=mix(state.x,x,k);state.y=mix(state.y,y,k);state.e=mix(state.e,target,reduce.matches?1:1-Math.exp(-dt*(kind==='gradient'?3.7:kind==='stamp'?STAMP_SPEED:5)));
  state.press*=reduce.matches?0:Math.exp(-dt*4);
  // Presupuesto: la escena usa como mucho ~45 % del hilo principal. En equipos lentos dibuja
  // menos cuadros por segundo en vez de trabar el desplazamiento y el resto de la página.
  const t0=performance.now();draw(canvas,state);cost=mix(cost,performance.now()-t0,.25);gap=clamp(cost*2.2,32,220);
  if((auto&&kind!=='ink'&&kind!=='stamp')||Math.abs(state.e-target)+Math.abs(state.x-x)+Math.abs(state.y-y)+state.press+Math.abs(selected-state.mode)>.001)wake()
 }
 function point(ev){const r=stage.getBoundingClientRect();tx=clamp((ev.clientX-r.left)/r.width);ty=clamp((ev.clientY-r.top)/r.height);wake()}
 on(stage,'pointerenter',ev=>{if(ev.pointerType==='mouse'){hover=true;setLatched(false);claim();point(ev)}});
 on(stage,'pointermove',ev=>{if(ev.pointerType==='mouse'||down)point(ev)});
 on(stage,'pointerleave',()=>{hover=false;wake()});
 on(stage,'pointerdown',ev=>{if(ev.target.closest('button'))return;const mouse=ev.pointerType==='mouse';down={x:ev.clientX,y:ev.clientY,id:ev.pointerId,mouse};if(mouse||latched){state.press=1;point(ev)}});
 on(window,'pointerup',ev=>{if(!down||down.id!==ev.pointerId)return;const tap=Math.hypot(ev.clientX-down.x,ev.clientY-down.y)<14;down=null;if(tap&&ev.pointerType!=='mouse'){setLatched(!latched);if(latched)state.press=reduce.matches?0:1;touchAt=performance.now();point(ev)}wake()});
 on(window,'pointercancel',()=>{down=null;wake()});
 on(stage,'focusin',()=>{focus=stage.matches(':focus-visible')&&performance.now()-touchAt>200;if(focus)claim();wake()});
 on(stage,'focusout',()=>{focus=false;wake()});
 on(stage,'keydown',ev=>{if(ev.target!==stage)return;
  if([' ','Enter','ArrowUp','ArrowDown','Escape'].includes(ev.key)){ev.preventDefault();ev.stopPropagation();
   if(ev.key==='Escape'){focus=false;setLatched(false);stage.blur()}
   else if(ev.key.startsWith('Arrow')){ty=clamp(ty+(ev.key==='ArrowUp'?-.15:.15));focus=true}
   else{const was=focus||latched;focus=false;setLatched(!was);state.press=1}
   wake()
  }
 });
 on(document,'visibilitychange',wake);on(reduce,'change',wake);
 const io=new IntersectionObserver(([item])=>{visible=item.isIntersecting;wake()});io.observe(stage);
 // Resolución útil por escena: la firma de texto aprovecha pantallas densas; fusión (244 px internos),
 // vidrio (384 px) y tinta (todo desenfocado) no ganan nada por encima de 1×.
 const cap=kind==='wall'?2:1;
 const ro=new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio||1,cap,1250/Math.max(w,h,1));canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));wake()});ro.observe(stage);
 return {pause(v){paused=v;wake()},destroy(){if(group.current===self)group.current=null;ac.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(raf)}}
}
export async function mountSlans(root,options={}){
 const base=options.brand||'/brand/';
 const marks=options.marks||await Promise.all([loadMark(options.signature||base+'logo-horizontal.webp'),loadMark(options.symbol||base+'logo-symbol.webp')]).then(([signature,symbol])=>({signature,symbol}));
 if(options.signal?.aborted)return {destroy(){},pause(){}};
 const sheet=document.createElement('style');sheet.textContent=style;document.head.append(sheet);
 const undo=[],effects=[],group={current:null};
 for(const kind of ['wall','gradient','glass','ink','stamp','light']){
  const tile=root.querySelector('.hs-tile--'+kind);if(!tile)continue;
  const old=[...tile.childNodes],heading=tile.querySelector('h2'),stage=document.createElement('div');stage.className='sl4-stage';
  tile.classList.add('sl4-tile');tile.replaceChildren(...(heading?[heading]:[]),stage);effects.push(attach(stage,kind,marks,group));
  undo.push(()=>{tile.classList.remove('sl4-tile');tile.replaceChildren(...old)})
 }
 // Keep non-art tiles readable and remove links for the lifetime of this demo.
 for(const a of root.querySelectorAll('a[href]')){const href=a.getAttribute('href'),tab=a.getAttribute('tabindex');a.removeAttribute('href');a.tabIndex=-1;undo.push(()=>{a.setAttribute('href',href);if(tab===null)a.removeAttribute('tabindex');else a.setAttribute('tabindex',tab)})}
 const stop=e=>{if(e.target.closest('a')){e.preventDefault();e.stopImmediatePropagation()}};
 root.addEventListener('click',stop,true);root.addEventListener('auxclick',stop,true);
 let disposed=false;
 const api={pause(v=true){effects.forEach(f=>f.pause(v))},destroy(){if(disposed)return;disposed=true;effects.forEach(f=>f.destroy());undo.reverse().forEach(f=>f());sheet.remove();root.removeEventListener('click',stop,true);root.removeEventListener('auxclick',stop,true)}};
 options.signal?.addEventListener('abort',api.destroy,{once:true});return api
}
