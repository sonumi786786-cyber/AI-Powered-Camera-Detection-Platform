// ======================== CANVAS SETUP ========================
const wrap = document.getElementById('canvas-wrap');
const canvas = document.getElementById('main-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const w=wrap.clientWidth, h=wrap.clientHeight;
  const data = canvas.width>0 ? ctx.getImageData(0,0,canvas.width,canvas.height) : null;
  canvas.width=w; canvas.height=h;
  ctx.fillStyle='white'; ctx.fillRect(0,0,w,h);
  if(data) ctx.putImageData(data,0,0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ======================== STATE ========================
let tool='brush', color='#ff5533', brushSize=5, eraserSize=50, opacity=1.0;
let drawing=false, startX=0, startY=0, snapshot=null;
const undoStack=[], redoStack=[];

// ======================== UNDO/REDO ========================
function saveState(){undoStack.push(canvas.toDataURL());if(undoStack.length>30)undoStack.shift();redoStack.length=0;}
function undo(){if(!undoStack.length)return;redoStack.push(canvas.toDataURL());const img=new Image();img.src=undoStack.pop();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);};}
function redo(){if(!redoStack.length)return;undoStack.push(canvas.toDataURL());const img=new Image();img.src=redoStack.pop();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);};}

// ======================== TOOLS ========================
const toolMap={'brush':'brush-btn','eraser':'eraser-btn','fill':'fill-btn','eyedropper':'eyedropper-btn','rect':'rect-btn','filled-rect':'filled-rect-btn','circle':'circle-btn','filled-circle':'filled-circle-btn','line':'line-btn','arrow':'arrow-btn'};
function setTool(t){tool=t;Object.entries(toolMap).forEach(([k,id])=>{const el=document.getElementById(id);if(el)el.classList.toggle('active',k===t);});canvas.style.cursor={brush:'crosshair',eraser:'cell',fill:'copy',eyedropper:'zoom-in'}[t]||'crosshair';}
Object.entries(toolMap).forEach(([t,id])=>{const el=document.getElementById(id);if(el)el.onclick=()=>setTool(t);});
document.getElementById('color-picker').oninput=e=>{setColor(e.target.value);document.querySelectorAll('.color-preset').forEach(p=>p.classList.remove('active'));};
document.querySelectorAll('.color-preset').forEach(p=>{p.onclick=()=>{setColor(p.dataset.color);document.getElementById('color-picker').value=color;document.querySelectorAll('.color-preset').forEach(x=>x.classList.remove('active'));p.classList.add('active');if(tool==='eraser')setTool('brush');};});
document.getElementById('size-slider').oninput=e=>{brushSize=+e.target.value;document.getElementById('size-label').textContent=brushSize+'px';};
document.getElementById('eraser-size-slider').oninput=e=>{eraserSize=+e.target.value;document.getElementById('eraser-size-label').textContent=eraserSize+'px';};
document.getElementById('opacity-slider').oninput=e=>{opacity=+e.target.value/100;document.getElementById('opacity-label').textContent=e.target.value+'%';};

function setColor(c){
  color=c;
  document.getElementById('color-picker').value=c;
  document.getElementById('cw-preview').style.background=c;
  document.getElementById('cw-preview-label').textContent=c;
}

// ======================== DRAW HELPERS ========================
function setupCtx(isErase=false){ctx.globalAlpha=isErase?1.0:opacity;ctx.strokeStyle=isErase?'white':color;ctx.fillStyle=color;ctx.lineWidth=isErase?eraserSize:brushSize;ctx.lineCap='round';ctx.lineJoin='round';}
function floodFill(x,y,fc){const id=ctx.getImageData(0,0,canvas.width,canvas.height);const d=id.data;const px=Math.round(x),py=Math.round(y);const idx=(py*canvas.width+px)*4;const tr=d[idx],tg=d[idx+1],tb=d[idx+2],ta=d[idx+3];const tmp=document.createElement('canvas');tmp.width=tmp.height=1;const tx=tmp.getContext('2d');tx.fillStyle=fc;tx.fillRect(0,0,1,1);const fd=tx.getImageData(0,0,1,1).data;if(tr===fd[0]&&tg===fd[1]&&tb===fd[2])return;const st=[[px,py]];const vis=new Set();while(st.length){const[cx,cy]=st.pop();const k=cy*canvas.width+cx;if(vis.has(k)||cx<0||cx>=canvas.width||cy<0||cy>=canvas.height)continue;const ci=(cy*canvas.width+cx)*4;if(d[ci]!==tr||d[ci+1]!==tg||d[ci+2]!==tb||d[ci+3]!==ta)continue;vis.add(k);d[ci]=fd[0];d[ci+1]=fd[1];d[ci+2]=fd[2];d[ci+3]=255;st.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);}ctx.putImageData(id,0,0);}
function drawShapePreview(x,y){if(!snapshot)return;ctx.putImageData(snapshot,0,0);setupCtx(false);ctx.globalAlpha=opacity;if(tool==='rect'){ctx.beginPath();ctx.rect(startX,startY,x-startX,y-startY);ctx.stroke();}else if(tool==='filled-rect'){ctx.fillRect(startX,startY,x-startX,y-startY);}else if(tool==='circle'){ctx.beginPath();ctx.ellipse((startX+x)/2,(startY+y)/2,Math.abs(x-startX)/2,Math.abs(y-startY)/2,0,0,Math.PI*2);ctx.stroke();}else if(tool==='filled-circle'){ctx.beginPath();ctx.ellipse((startX+x)/2,(startY+y)/2,Math.abs(x-startX)/2,Math.abs(y-startY)/2,0,0,Math.PI*2);ctx.fill();}else if(tool==='line'){ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(x,y);ctx.stroke();}else if(tool==='arrow'){ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(x,y);ctx.stroke();const a=Math.atan2(y-startY,x-startX),l=14+brushSize;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-l*Math.cos(a-0.4),y-l*Math.sin(a-0.4));ctx.lineTo(x-l*Math.cos(a+0.4),y-l*Math.sin(a+0.4));ctx.closePath();ctx.fill();}ctx.globalAlpha=1;}

// ======================== MOUSE/TOUCH ========================
function getPos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*(canvas.width/r.width),y:(e.clientY-r.top)*(canvas.height/r.height)};}
canvas.addEventListener('mousedown',e=>{const{x,y}=getPos(e);if(tool==='fill'){saveState();floodFill(x,y,color);return;}if(tool==='eyedropper'){const p=ctx.getImageData(Math.round(x),Math.round(y),1,1).data;setColor('#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join(''));setTool('brush');return;}saveState();drawing=true;startX=x;startY=y;snapshot=ctx.getImageData(0,0,canvas.width,canvas.height);if(tool==='brush'||tool==='eraser'){setupCtx(tool==='eraser');ctx.beginPath();ctx.moveTo(x,y);}});
canvas.addEventListener('mousemove',e=>{const{x,y}=getPos(e);document.getElementById('coord-display').textContent=`x: ${Math.round(x)}, y: ${Math.round(y)}`;if(!drawing)return;if(tool==='brush'){setupCtx(false);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);}else if(tool==='eraser'){setupCtx(true);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);}else drawShapePreview(x,y);});
canvas.addEventListener('mouseup',e=>{if(drawing){const{x,y}=getPos(e);if(!['brush','eraser'].includes(tool))drawShapePreview(x,y);}drawing=false;snapshot=null;ctx.globalAlpha=1;});
canvas.addEventListener('mouseleave',()=>{if(drawing){drawing=false;snapshot=null;ctx.globalAlpha=1;}});
function touchH(type,e){e.preventDefault();const t=e.touches[0]||e.changedTouches[0];canvas.dispatchEvent(new MouseEvent(type,{clientX:t.clientX,clientY:t.clientY}));}
canvas.addEventListener('touchstart',e=>touchH('mousedown',e),{passive:false});
canvas.addEventListener('touchmove',e=>touchH('mousemove',e),{passive:false});
canvas.addEventListener('touchend',e=>touchH('mouseup',e),{passive:false});

// ======================== ACTION BUTTONS ========================
document.getElementById('undo-btn').onclick=undo;
document.getElementById('redo-btn').onclick=redo;
document.getElementById('clear-btn').onclick=()=>{saveState();ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);};
document.getElementById('save-btn').onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='painting_'+Date.now()+'.png';a.click();};
window.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='z'){undo();return;}if(e.ctrlKey&&(e.key==='y'||e.key==='Y')){redo();return;}const k={b:'brush',e:'eraser',f:'fill',r:'rect',c:'circle',l:'line',i:'eyedropper'};if(k[e.key.toLowerCase()]&&!e.ctrlKey&&!e.altKey)setTool(k[e.key.toLowerCase()]);});

// ======================== TOAST ========================
function showToast(msg){
  const t=document.getElementById('gesture-toast');
  t.textContent=msg; t.style.opacity='1';
  clearTimeout(t._tid);
  t._tid=setTimeout(()=>t.style.opacity='0', 2000);
}

// ======================== COLOR WHEEL ========================
const cwPopup    = document.getElementById('color-wheel-popup');
const cwCanvas   = document.getElementById('color-wheel-canvas');
const cwCtx      = cwCanvas.getContext('2d');
const cwPreview  = document.getElementById('cw-preview');
const cwBright   = document.getElementById('cw-brightness');
const cwCrosshair= document.getElementById('cw-crosshair');
const cwPreviewLabel = document.getElementById('cw-preview-label');

let cwBrightness  = 1.0;
let colorWheelOpen= false;
// Currently hovered color on wheel (not yet confirmed)
let pendingColor  = null;
// Offset of popup top-left relative to wrap
let popupOffsetX  = 0, popupOffsetY = 0;
// Popup dimensions (after layout)
const CW_R = 80; // half of 160px wheel

function drawWheelSolid(){
  const r = cwCanvas.width / 2;
  const imageData = cwCtx.createImageData(cwCanvas.width, cwCanvas.height);
  const data = imageData.data;
  for(let y=0; y<cwCanvas.height; y++){
    for(let x=0; x<cwCanvas.width; x++){
      const dx=x-r, dy=y-r;
      const dist=Math.sqrt(dx*dx+dy*dy);
      if(dist>r){ 
        // transparent outside circle
        continue;
      }
      const hue=(Math.atan2(dy,dx)*180/Math.PI+360)%360;
      const sat=(dist/r)*100;
      const light=50*cwBrightness;
      // hsl to rgb
      const rgb=hslToRgb(hue/360, sat/100, light/100);
      const idx=(y*cwCanvas.width+x)*4;
      data[idx]=rgb[0]; data[idx+1]=rgb[1]; data[idx+2]=rgb[2]; data[idx+3]=255;
    }
  }
  cwCtx.putImageData(imageData,0,0);
}

// Efficient HSL to RGB
function hslToRgb(h,s,l){
  let r,g,b;
  if(s===0){r=g=b=l;}
  else{
    const q=l<0.5?l*(1+s):l+s-l*s;
    const p=2*l-q;
    r=hue2rgb(p,q,h+1/3);
    g=hue2rgb(p,q,h);
    b=hue2rgb(p,q,h-1/3);
  }
  return[Math.round(r*255),Math.round(g*255),Math.round(b*255)];
}
function hue2rgb(p,q,t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;}

function rgbToHex(r,g,b){return'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');}

// Get color at local wheel coords (lx,ly relative to wheel canvas top-left)
function getColorAtWheelPos(lx,ly){
  const r=cwCanvas.width/2;
  const dx=lx-r, dy=ly-r;
  const dist=Math.sqrt(dx*dx+dy*dy);
  if(dist>r) return null;
  const hue=(Math.atan2(dy,dx)*180/Math.PI+360)%360;
  const sat=(dist/r)*100;
  const light=50*cwBrightness;
  const rgb=hslToRgb(hue/360,sat/100,light/100);
  return rgbToHex(rgb[0],rgb[1],rgb[2]);
}

// Open popup near finger — smart positioning to stay in view
function openColorWheel(fingerScreenX, fingerScreenY){
  colorWheelOpen=true;
  pendingColor=null;
  cwPopup.classList.add('visible');
  drawWheelSolid();

  const wr=wrap.getBoundingClientRect();
  // finger position relative to wrap
  let fx=fingerScreenX-wr.left;
  let fy=fingerScreenY-wr.top;

  // Show popup above finger, centered horizontally
  // First measure popup size
  const pw=cwPopup.offsetWidth||220;
  const ph=cwPopup.offsetHeight||340;

  let left=fx-pw/2;
  let top=fy-ph-30; // 30px above finger

  // Clamp to stay in view
  if(left<8) left=8;
  if(left+pw>wr.width-8) left=wr.width-pw-8;
  if(top<8){ top=fy+40; } // show below if not enough space above

  cwPopup.style.left=left+'px';
  cwPopup.style.top=top+'px';
  popupOffsetX=left;
  popupOffsetY=top;

  cwCrosshair.style.display='none';
  cwPreview.style.background=color;
  cwPreviewLabel.textContent=color;
}

function closeColorWheel(){
  colorWheelOpen=false;
  cwPopup.classList.remove('visible');
  cwCrosshair.style.display='none';
  pendingColor=null;
}

// Called every frame during pinch — fingerX/Y are in wrap-space pixels
function updateColorWheelHover(fingerX, fingerY){
  if(!colorWheelOpen) return;

  // wheel canvas position within popup (accounting for padding, title, etc.)
  // The wheel canvas is after title (20px) + gap (10px) + some padding
  // popup has padding:14px top, title ~18px, gap 10px
  const wheelOffsetInPopup_x = (cwPopup.offsetWidth - cwCanvas.width) / 2;
  const wheelOffsetInPopup_y = 14 + 18 + 10; // rough: padding + title + gap

  // finger position in popup space
  const relX = fingerX - popupOffsetX - wheelOffsetInPopup_x;
  const relY = fingerY - popupOffsetY - wheelOffsetInPopup_y;

  const picked = getColorAtWheelPos(relX, relY);
  if(picked){
    pendingColor=picked;
    cwPreview.style.background=picked;
    cwPreviewLabel.textContent=picked;
    // Move crosshair
    const crossX = popupOffsetX + wheelOffsetInPopup_x + relX;
    const crossY = popupOffsetY + wheelOffsetInPopup_y + relY;
    cwCrosshair.style.display='block';
    cwCrosshair.style.left=(positionOffsetX + relX + wheelOffsetInPopup_x)+'px';
    cwCrosshair.style.top=(positionOffsetY + relY + wheelOffsetInPopup_y)+'px';
    // position crosshair inside the wheel canvas div
    cwCrosshair.style.left=(relX+wheelOffsetInPopup_x/2)+'px';
    cwCrosshair.style.top=(relY)+'px';
  }
}

// Brightness slider
cwBright.oninput=e=>{
  cwBrightness=+e.target.value/100;
  drawWheelSolid();
};

// Preset dots in popup
document.querySelectorAll('.cw-preset-dot').forEach(d=>{
  d.onclick=()=>{
    setColor(d.dataset.color);
    document.querySelectorAll('.cw-preset-dot').forEach(x=>x.classList.remove('selected'));
    d.classList.add('selected');
    pendingColor=d.dataset.color;
    showToast('🎨 '+d.dataset.color);
  };
});

// hsl string -> hex
function hslToHex(hsl){
  const tmp=document.createElement('canvas');tmp.width=tmp.height=1;
  const tc=tmp.getContext('2d');tc.fillStyle=hsl;tc.fillRect(0,0,1,1);
  const d=tc.getImageData(0,0,1,1).data;
  return '#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
}

// ======================== CAMERA GESTURE ========================
const camBtn        = document.getElementById('cam-btn');
const camOverlay    = document.getElementById('cam-overlay');
const camVideo      = document.getElementById('cam-video');
const camCanvas     = document.getElementById('cam-canvas');
const camCtx        = camCanvas.getContext('2d');
const drawOvEl      = document.getElementById('draw-overlay');
const drawOvCtx     = drawOvEl.getContext('2d');
const camStatus     = document.getElementById('cam-status');
const cursorDot     = document.getElementById('cursor-dot');
const eraserRing    = document.getElementById('eraser-ring');
const gestureDisplay= document.getElementById('gesture-display');
const fingerCountEl = document.getElementById('finger-count');

let camActive=false, prevX=null, prevY=null, rafId=null;
let camW=0, camH=0;

camBtn.onclick=()=>{ if(!camActive) startCamera(); else stopCamera(); };

async function startCamera(){
  camActive=true;
  camBtn.classList.add('cam-active');
  camBtn.innerHTML='🛑';
  camOverlay.classList.add('active');
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}}});
    camVideo.srcObject=stream;
    await new Promise(r=>camVideo.onloadedmetadata=r);
    camW=wrap.clientWidth; camH=wrap.clientHeight;
    camCanvas.width=camW; camCanvas.height=camH;
    drawOvEl.width=camW; drawOvEl.height=camH;
    drawOvCtx.clearRect(0,0,camW,camH);
    if(typeof Hands!=='undefined') initHandTracking();
    else camStatus.textContent='⚠️ Hand library load nahi hua — refresh karo';
  }catch(err){
    camStatus.textContent='❌ Camera permission do pehle';
    console.error(err);
  }
}

function stopCamera(){
  camActive=false;
  camBtn.classList.remove('cam-active');
  camBtn.innerHTML='📷';
  camOverlay.classList.remove('active');
  cursorDot.style.display='none';
  eraserRing.style.display='none';
  gestureDisplay.textContent='';
  fingerCountEl.textContent='';
  closeColorWheel();
  if(camVideo.srcObject) camVideo.srcObject.getTracks().forEach(t=>t.stop());
  prevX=null; prevY=null;
  smoothX=null; smoothY=null;
  latestLM=null; lastExt=0;
  gbuf=[]; stableG='none';
  gHoldMap={fist:0,pinch:0};
  if(rafId) cancelAnimationFrame(rafId);
}

// ── Finger helpers ──
function countExtended(lm){
  let n=0;
  const tips=[8,12,16,20], pips=[6,10,14,18];
  for(let i=0;i<4;i++) if(lm[tips[i]].y < lm[pips[i]].y - 0.03) n++;
  if(Math.abs(lm[4].x-lm[2].x)>0.06) n++;
  return n;
}

function palmCenter(lm){const pts=[0,1,5,9,13,17];let sx=0,sy=0;pts.forEach(i=>{sx+=lm[i].x;sy+=lm[i].y;});return{x:sx/pts.length,y:sy/pts.length};}
function palmRadius(lm){const dx=(lm[9].x-lm[0].x)*camW;const dy=(lm[9].y-lm[0].y)*camH;return Math.sqrt(dx*dx+dy*dy)*0.7;}

function isFist(lm){
  const tips=[8,12,16,20], pips=[6,10,14,18];
  let curled=0;
  for(let i=0;i<4;i++) if(lm[tips[i]].y > lm[pips[i]].y + 0.01) curled++;
  return curled >= 3;
}

// ── Pinch: thumb+index distance in SCREEN pixels ──
function getPinchDist(lm){
  const dx=(lm[4].x-lm[8].x)*camW;
  const dy=(lm[4].y-lm[8].y)*camH;
  return Math.sqrt(dx*dx+dy*dy);
}
function isPinch(lm){ return getPinchDist(lm)<40; }

// Pinch midpoint in screen (wrap) space — mirrored X
function pinchMidpoint(lm){
  return {
    x: ((1-lm[4].x)+(1-lm[8].x))/2*camW,
    y: (lm[4].y+lm[8].y)/2*camH
  };
}

// Index tip in screen space (mirrored)
function indexTip(lm){
  return {
    x: (1-lm[8].x)*camW,
    y: lm[8].y*camH
  };
}

// ── Classify ──
function classifyRaw(lm){
  const ext=countExtended(lm);
  if(ext>=4)                  return 'erase';
  if(ext===1)                 return 'draw';
  if(ext===0 && isFist(lm))  return 'fist';
  if(isPinch(lm))             return 'pinch';
  return 'pause';
}

// ── Stability ──
let gbuf=[], stableG='none';
const GFRAMES=6;
let gHoldMap={fist:0,pinch:0};

function updateStableG(raw){
  const now=Date.now();
  if(raw==='fist'){
    if(!gHoldMap.fist) gHoldMap.fist=now;
    gHoldMap.pinch=0; gbuf=[];
    if(now-gHoldMap.fist >= 800 && stableG!=='fist'){ prevX=null;prevY=null;stableG='fist'; }
    return;
  }
  if(raw==='pinch'){
    if(!gHoldMap.pinch) gHoldMap.pinch=now;
    gHoldMap.fist=0; gbuf=[];
    if(now-gHoldMap.pinch >= 500 && stableG!=='pinch'){ prevX=null;prevY=null;stableG='pinch'; }
    return;
  }
  gHoldMap.fist=0; gHoldMap.pinch=0;
  gbuf.push(raw);
  if(gbuf.length>GFRAMES) gbuf.shift();
  if(gbuf.length===GFRAMES && gbuf.every(g=>g===raw)){
    if(stableG!==raw){ prevX=null;prevY=null;stableG=raw; }
  }
}

// ── Smooth ──
let smoothX=null, smoothY=null;
const SMOOTH=0.35;
let lastExt=0, latestLM=null;
let lastPalmX=0, lastPalmY=0, lastPalmR=0;

// Flags
let fistFired=false;
let pinchWasActive=false; // tracks if we were in pinch state last frame

// ── RAF render loop ──
function startRenderLoop(){
  function frame(){
    if(!camActive) return;
    camCtx.clearRect(0,0,camW,camH);

    if(latestLM){
      drawSkeleton(latestLM, stableG);
      const scx=canvas.width/camW, scy=canvas.height/camH;

      // ERASE
      if(stableG==='erase'){
        eraserRing.style.display='block';
        eraserRing.style.left=lastPalmX+'px'; eraserRing.style.top=lastPalmY+'px';
        eraserRing.style.width=lastPalmR*2+'px'; eraserRing.style.height=lastPalmR*2+'px';
        cursorDot.style.display='none';
        ctx.fillStyle='white';
        ctx.beginPath();ctx.arc(lastPalmX*scx,lastPalmY*scy,lastPalmR*scx,0,Math.PI*2);ctx.fill();
        drawOvCtx.save();drawOvCtx.globalCompositeOperation='destination-out';
        drawOvCtx.beginPath();drawOvCtx.arc(lastPalmX,lastPalmY,lastPalmR,0,Math.PI*2);
        drawOvCtx.fillStyle='rgba(0,0,0,1)';drawOvCtx.fill();drawOvCtx.restore();
        prevX=null; prevY=null;
        closeColorWheel();
        pinchWasActive=false;

      // DRAW
      } else if(stableG==='draw' && smoothX!==null){
        eraserRing.style.display='none';
        closeColorWheel();
        pinchWasActive=false;
        const ds=Math.max(10,brushSize+4);
        cursorDot.style.cssText=`display:block;position:absolute;left:${smoothX}px;top:${smoothY}px;width:${ds}px;height:${ds}px;background:${color};border:2px solid rgba(255,255,255,.85);box-shadow:0 0 8px ${color}aa;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);z-index:30`;
        const cx=smoothX*scx, cy=smoothY*scy;
        if(prevX!==null&&prevY!==null){
          ctx.beginPath();ctx.moveTo(prevX,prevY);ctx.lineTo(cx,cy);
          ctx.strokeStyle=color;ctx.lineWidth=brushSize;ctx.lineCap='round';ctx.lineJoin='round';
          ctx.globalAlpha=opacity;ctx.stroke();ctx.globalAlpha=1;
          drawOvCtx.beginPath();drawOvCtx.moveTo(prevX/scx,prevY/scy);drawOvCtx.lineTo(smoothX,smoothY);
          drawOvCtx.strokeStyle=color;drawOvCtx.lineWidth=brushSize;drawOvCtx.lineCap='round';drawOvCtx.lineJoin='round';
          drawOvCtx.globalAlpha=opacity;drawOvCtx.stroke();drawOvCtx.globalAlpha=1;
        }
        prevX=cx; prevY=cy;

      // ── PINCH — COLOUR WHEEL (FIXED) ──
      } else if(stableG==='pinch' && latestLM){
        eraserRing.style.display='none';
        prevX=null; prevY=null;

        const mid=pinchMidpoint(latestLM);
        const tip=indexTip(latestLM);

        // Open wheel once on first pinch frame
        if(!pinchWasActive){
          pinchWasActive=true;
          openColorWheel(mid.x, mid.y);
          showToast('🤏 Colour wheel khula! Index finger se chuno');
        }

        // Use index finger tip to hover over wheel
        // Translate tip to popup-local coordinates
        const pwLeft=parseFloat(cwPopup.style.left||'0');
        const pwTop=parseFloat(cwPopup.style.top||'0');

        // Wheel canvas offset within popup
        // Popup padding-top=14px, title≈18px, gap=10px
        const wheelInPopupY = 14 + 18 + 10;
        const wheelInPopupX = (cwPopup.offsetWidth - cwCanvas.width) / 2;

        const localX = tip.x - pwLeft - wheelInPopupX;
        const localY = tip.y - pwTop - wheelInPopupY;

        const picked = getColorAtWheelPos(localX, localY);
        if(picked){
          pendingColor=picked;
          cwPreview.style.background=picked;
          cwPreviewLabel.textContent=picked;
          // Show cursor dot on tip
          cursorDot.style.cssText=`display:block;position:absolute;left:${tip.x}px;top:${tip.y}px;width:18px;height:18px;background:${picked};border:3px solid white;box-shadow:0 0 12px ${picked};border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);z-index:30`;
        } else {
          // Finger not on wheel — show gray dot, keep last pending
          cursorDot.style.cssText=`display:block;position:absolute;left:${tip.x}px;top:${tip.y}px;width:14px;height:14px;background:rgba(200,200,200,.5);border:2px dashed white;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);z-index:30`;
        }

      // FIST — camera off
      } else if(stableG==='fist'){
        eraserRing.style.display='none';
        cursorDot.style.display='none';
        prevX=null; prevY=null;
        closeColorWheel();
        pinchWasActive=false;
        if(!fistFired){
          fistFired=true;
          showToast('👊 Camera band ho raha hai...');
          setTimeout(()=>stopCamera(), 700);
        }

      // PAUSE / none
      } else {
        eraserRing.style.display='none';
        prevX=null; prevY=null;

        // Pinch released — confirm colour
        if(pinchWasActive){
          pinchWasActive=false;
          if(pendingColor){
            setColor(pendingColor);
            showToast('✅ Colour set: '+pendingColor);
          }
          closeColorWheel();
        }

        if(smoothX!==null){
          cursorDot.style.cssText=`display:block;position:absolute;left:${smoothX}px;top:${smoothY}px;width:12px;height:12px;background:rgba(150,150,150,.3);border:2px dashed #999;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);z-index:30`;
        } else {
          cursorDot.style.display='none';
        }
      }
      if(stableG!=='fist') fistFired=false;
    }
    rafId=requestAnimationFrame(frame);
  }
  rafId=requestAnimationFrame(frame);
}

// ── MediaPipe init ──
function initHandTracking(){
  const hands=new Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`});
  hands.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:0.7,minTrackingConfidence:0.5});
  hands.onResults(onResults);
  camStatus.textContent='✅ Hath dikhao! ☝️ draw · ✋ erase · 🤏 colour · 👊 off';

  let sending=false;
  async function mpLoop(){
    if(!camActive) return;
    if(!sending){sending=true;try{await hands.send({image:camVideo});}catch(e){}sending=false;}
    setTimeout(mpLoop,16);
  }
  mpLoop();
  startRenderLoop();
}

// ── onResults ──
function onResults(results){
  if(!results.multiHandLandmarks||!results.multiHandLandmarks.length){
    latestLM=null; lastExt=0;
    smoothX=null; smoothY=null;
    prevX=null; prevY=null;
    gbuf=[]; stableG='none';
    gHoldMap={fist:0,pinch:0};
    gestureDisplay.textContent=''; fingerCountEl.textContent='';
    cursorDot.style.display='none'; eraserRing.style.display='none';
    // Confirm pending color if hand leaves while pinch was open
    if(pinchWasActive){
      pinchWasActive=false;
      if(pendingColor){ setColor(pendingColor); showToast('✅ Colour set: '+pendingColor); }
      closeColorWheel();
    }
    return;
  }

  const lm=results.multiHandLandmarks[0];
  latestLM=lm;
  lastExt=countExtended(lm);
  fingerCountEl.textContent=`${lastExt} ungli`;

  // Smooth index tip
  const rawIx=(1-lm[8].x)*camW;
  const rawIy=lm[8].y*camH;
  if(smoothX===null){smoothX=rawIx;smoothY=rawIy;}
  else{smoothX+=(rawIx-smoothX)*SMOOTH;smoothY+=(rawIy-smoothY)*SMOOTH;}

  // Palm
  const pc=palmCenter(lm);
  lastPalmX=(1-pc.x)*camW; lastPalmY=pc.y*camH;
  lastPalmR=palmRadius(lm);

  // Stable gesture
  const raw=classifyRaw(lm);
  updateStableG(raw);

  const labels={draw:'✏️ DRAW',pause:'⏸ RUKA',erase:'🧹 ERASE',fist:'👊 CAM OFF',pinch:'🤏 COLOUR',none:''};
  gestureDisplay.textContent=labels[stableG]||'';
}

// ── Skeleton ──
function drawSkeleton(lm,gesture){
  const W=camW,H=camH;
  const conns=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]];
  const lc={draw:'rgba(60,200,255,.6)',erase:'rgba(255,70,70,.6)',fist:'rgba(255,190,0,.7)',pinch:'rgba(160,255,100,.7)',pause:'rgba(160,160,160,.25)',none:'rgba(120,120,120,.2)'}[gesture]||'rgba(120,120,120,.2)';
  camCtx.strokeStyle=lc;camCtx.lineWidth=1.5;
  conns.forEach(([a,b])=>{camCtx.beginPath();camCtx.moveTo((1-lm[a].x)*W,lm[a].y*H);camCtx.lineTo((1-lm[b].x)*W,lm[b].y*H);camCtx.stroke();});
  lm.forEach((p,i)=>{
    const x=(1-p.x)*W,y=p.y*H,big=i===8||i===4;
    camCtx.beginPath();camCtx.arc(x,y,big?7:3,0,Math.PI*2);
    const fc={draw:i===8?'#00eeff':'rgba(60,200,255,.7)',erase:'rgba(255,90,60,.85)',fist:'rgba(255,200,0,.85)',pinch:i===8||i===4?'#ccff66':'rgba(160,255,100,.85)',pause:'rgba(160,160,160,.4)'}[gesture]||'rgba(120,120,120,.35)';
    camCtx.fillStyle=fc;camCtx.fill();
  });
}
