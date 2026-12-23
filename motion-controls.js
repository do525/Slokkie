/* Optional phone sensors for QR controllers. Touch controls remain available. */
(() => {
  let listeners=null, generation=0, baseline=null, filtered={x:0,y:0};
  const angleDiff=(a,b)=>((a-b+540)%360)-180;
  function stop() {
    generation++;
    if (listeners) {
      window.removeEventListener('deviceorientation',listeners.orientation);
      window.removeEventListener('devicemotion',listeners.motion);
      document.removeEventListener('visibilitychange',listeners.visibility);
      clearTimeout(listeners.timer);
    }
    listeners=null; baseline=null; filtered={x:0,y:0};
  }
  async function start({onTilt,onShake,onUnavailable}={}) {
    stop();
    const id=generation;
    const type=onTilt?'orientation':'motion';
    const Sensor=type==='orientation'?window.DeviceOrientationEvent:window.DeviceMotionEvent;
    function fail(message) { if(id!==generation)return false; stop(); onUnavailable?.(message); return false; }
    if (!window.isSecureContext || !Sensor) return fail(slText("Bewegingssensor niet beschikbaar. Gebruik de knoppen."));
    try {
      if (typeof Sensor.requestPermission==='function') {
        const permission=await Sensor.requestPermission();
        if(id!==generation)return false;
        if(permission!=='granted')return fail(slText("Geen sensortoegang. Gebruik de knoppen."));
      }
    } catch(e) { return fail(slText("Geen sensortoegang. Gebruik de knoppen.")); }
    if(id!==generation)return false;
    let lastAccel=null, lastShake=0, received=false;
    const info={};
    function ready() { if(!received){received=true;clearTimeout(info.timer);} }
    info.orientation=e=>{
      if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
      ready();
      const angle=(window.screen?.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
      if(!baseline)baseline={gamma:e.gamma,beta:e.beta};
      const g=angleDiff(e.gamma,baseline.gamma), b=angleDiff(e.beta,baseline.beta);
      const x=g*Math.cos(angle)+b*Math.sin(angle), y=b*Math.cos(angle)-g*Math.sin(angle);
      filtered.x=filtered.x*.65+x*.35; filtered.y=filtered.y*.65+y*.35;
      const normalize=v=>Math.abs(v)<3?0:Math.max(-1,Math.min(1,(v-Math.sign(v)*3)/24));
      onTilt?.({x:normalize(filtered.x),y:normalize(filtered.y)});
    };
    info.motion=e=>{
      const a=e.accelerationIncludingGravity;
      if(!a || ![a.x,a.y,a.z].every(Number.isFinite))return;
      ready();
      const v=[a.x,a.y,a.z];
      if(lastAccel && Math.hypot(...v.map((n,i)=>n-lastAccel[i]))>16 && Date.now()-lastShake>850) {
        lastShake=Date.now();onShake?.();
      }
      lastAccel=v;
    };
    info.visibility=()=>{if(document.hidden){baseline=null;filtered={x:0,y:0};onTilt?.({x:0,y:0});lastAccel=null;}};
    info.timer=setTimeout(()=>{if(!received)fail(slText("Geen sensorgegevens ontvangen. Gebruik de knoppen."));},3000);
    listeners=info;
    if(onTilt)window.addEventListener('deviceorientation',info.orientation);
    if(onShake)window.addEventListener('devicemotion',info.motion);
    document.addEventListener('visibilitychange',info.visibility);
    return true;
  }
  function recenter(){baseline=null;filtered={x:0,y:0};}
  window.PhoneMotion={start,stop,recenter};
})();