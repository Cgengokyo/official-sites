import * as T from './vendor/three.min.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value, bound) => Math.max(-bound, Math.min(bound, value));

function letter() {
  const shape = new T.Shape();
  const angle = .48;
  shape.absarc(0,0,1,angle,Math.PI*2-angle);
  shape.absarc(0,0,.61,-angle,angle,true);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth:.22, bevelThickness:.045, bevelSize:.035, bevelSegments:4, curveSegments:80
  });
  geometry.translate(0,0,-.11);
  const face = new T.MeshStandardMaterial({color:0x95faff,metalness:.42,roughness:.24,emissive:0x09677e});
  const side = new T.MeshStandardMaterial({color:0x6ed5f5,metalness:.78,roughness:.25});
  const mesh = new T.Mesh(geometry,[face,side]);
  const trim = new T.LineSegments(new T.EdgesGeometry(geometry,15),new T.LineBasicMaterial({color:0xd5ffff}));
  mesh.add(trim);
  return mesh;
}

function setupSeal(button) {
  const renderer = new T.WebGLRenderer({canvas:button.firstElementChild,alpha:true,antialias:true});
  renderer.setSize(800,800,false);
  const camera = new T.PerspectiveCamera(35,1,.1,20);
  camera.position.z = 4.5;
  const scene = new T.Scene();
  const c = letter();
  // Project the icy detail of the static emblem onto the two caps.
  const uv = c.geometry.attributes.uv;
  const pos = c.geometry.attributes.position;
  for (let i=0;i<uv.count;i++) {
    uv.setXY(i,.724+pos.getX(i)*.085,.595+pos.getY(i)*.207);
  }
  new T.TextureLoader().load(new URL('bering.webp',import.meta.url).href, map => {
    map.colorSpace = T.SRGBColorSpace;
    const face = c.material[0];
    face.map = face.emissiveMap = map;
    face.color.setHex(0xffffff);
    face.emissive.setHex(0x9effff);
    face.needsUpdate = true;
    refresh();
  });
  c.rotation.set(.09,.31,0);
  scene.add(c,new T.HemisphereLight(0xefffff,0x089bbc,1.5));
  for (const [x,y,z,power] of [[-2,3,4,2.5],[3,-2,1,3],[-3,-1,-1,5]]) {
    const light = new T.DirectionalLight(0xe6ffff,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  let velocity = 0, start, last, dragged, visible = false, frame, time = 0;
  const colors = [0x95faff,0xebacff,0xffc069,0x95ffbc];
  let tone = 0;
  function draw(now) {
    if (document.querySelector('#space').open) {
      frame = 0;
      return;
    }
    if (now-time < 32 && !start && !reduced.matches) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const step = Math.min(2,(now-time)/16.67);
    time = now;
    if (!start) {
      c.rotation.y += velocity*step;
      velocity *= Math.pow(.94,step);
      if (Math.abs(velocity)<.015) {
        const target = .26 + (reduced.matches ? 0 : .12*Math.sin(now*.001));
        c.rotation.y += clamp(Math.sin(target-c.rotation.y),1)*.08*step;
        c.rotation.x += (.09-c.rotation.x)*.07*step;
      }
    }
    renderer.render(scene,camera);
    frame = visible && (!reduced.matches || Math.abs(velocity)>.001) ? requestAnimationFrame(draw) : 0;
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function burst() {
    if (reduced.matches) return;
    for (let n=0; n<32; n++) {
      const spark = document.createElement('i');
      button.append(spark);
      const angle = Math.random()*360;
      spark.animate([
        {transform:'rotate('+angle+'deg) translateX(30px)'},
        {transform:'rotate('+angle+'deg) translateX('+button.clientWidth*.69+'px)',opacity:0}
      ],{duration:500+Math.random()*500,easing:'ease-out'}).onfinish = () => spark.remove();
    }
  }
  function spin() {
    velocity = .42;
    burst();
    refresh();
    return 'C.rotate(360)';
  }
  function color() {
    tone = (tone+1)%colors.length;
    const face = c.material[0];
    face.color.setHex(colors[tone]);
    face.emissive.copy(face.color).multiplyScalar(.21);
    burst();
    refresh();
    return '#'+face.color.getHexString();
  }
  button.onpointerdown = e => {
    start = last = e;
    dragged = false;
    button.setPointerCapture(e.pointerId);
  };
  button.onpointermove = e => {
    if (!start) return;
    if (Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>4) dragged = true;
    velocity = clamp((e.clientX-last.clientX)*.015,.45);
    c.rotation.y += velocity;
    c.rotation.x = clamp(c.rotation.x+(e.clientY-last.clientY)*.012,1.3);
    last = e;
    refresh();
  };
  button.onlostpointercapture = () => {
    start = null;
    if (Math.abs(velocity)>.16) burst();
    refresh();
  };
  button.onclick = e => { if (!dragged || !e.detail) color(); };
  document.querySelector('#space').addEventListener('close', refresh);
  const hint = document.querySelector('.hint');
  hint.onclick = spin;
  const background = new Image();
  background.onload = () => {
    button.parentNode.classList.add('live');
    button.hidden = hint.hidden = false;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) refresh();
    }).observe(button);
  };
  background.src = new URL('sky.webp',import.meta.url);
  return {spin,color};
}

// Reproject the landscape onto a depth mesh. Keep UVs aligned from the
// starting camera, giving the nearby shore or cliff edges more parallax.
function terrain(id,texture) {
  const geometry = new T.PlaneGeometry(2,2,180,100);
  const p = geometry.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), y = p.getY(i);
    const ground = Math.max(0,-y + (id===4 ? .2 : 0));
    const slope = [1,.24,.95,.55,.1][id];
    const depth = 34/(1+ground*1.5+slope*x*x*1.6);
    p.setXYZ(i,x*depth*1.34,y*depth*.67,-depth);
  }
  return new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture}));
}

function towers(scene) {
  const windows = document.createElement('canvas');
  windows.width = 128;
  windows.height = 512;
  const ctx = windows.getContext('2d');
  ctx.fillStyle = '#06152a';
  ctx.fillRect(0,0,128,512);
  for (let y=0;y<512;y+=10) for (let x=0;x<128;x+=8) {
    ctx.fillStyle = ['#8adfff','#203757','#123550','#ffe5a9','#1072aa'][Math.floor(Math.random()*5)];
    ctx.fillRect(x,y,6,5);
  }
  const texture = new T.CanvasTexture(windows);
  texture.colorSpace = T.SRGBColorSpace;
  const block = new T.BoxGeometry(1,1,1);
  const mat = new T.MeshBasicMaterial({map:texture});
  for (let i=0;i<12;i++) {
    const tower = new T.Mesh(block,mat);
    tower.scale.set(1.2,6+Math.random()*5,1.5);
    tower.position.set((i%2?1:-1)*(3.5+Math.random()*2),-4,-2-Math.floor(i/2)*1.9);
    scene.add(tower);
  }
}

function particles(id) {
  const geometry = new T.BufferGeometry();
  const positions = [];
  for (let n=0;n<750;n++) positions.push(Math.random()*22-11,Math.random()*12-6,-Math.random()*17);
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const ctx = sprite.getContext('2d');
  const glow = ctx.createRadialGradient(16,16,0,16,16,16);
  glow.addColorStop(0,'white');
  glow.addColorStop(.25,'#ffffffcc');
  glow.addColorStop(1,'#ffffff00');
  ctx.fillStyle = glow;
  ctx.fillRect(0,0,32,32);
  return new T.Points(geometry,new T.PointsMaterial({
    map:new T.CanvasTexture(sprite),color:[0xccff74,0xffffff,0xffcd71,0x73faff,0xffd286][id],
    size:[.08,.055,.04,.035,.05][id],transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }));
}

export function init(status,t) {
  const seal = setupSeal(document.querySelector('.seal'));
  const canvas = document.querySelector('#space canvas');
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const camera = new T.PerspectiveCamera(54,1,.1,100);
  const scene = new T.Scene();
  const ray = new T.Raycaster();
  const collected = new Set();
  let id, dust, token, frame, generation=0, start, last, x=0,y=0,z=0,clock=0;
  const travel = document.querySelector('.travel');
  function refresh() {
    if (token && !frame) frame = requestAnimationFrame(draw);
  }
  function reset() {
    refresh();
    x=y=z=0;
    travel.disabled=false;
  }
  function move(step) {
    refresh();
    z = Math.min(5,Math.max(0,z+step));
    travel.disabled = z===5;
  }
  function resize() {
    if (!canvas.clientHeight) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect = canvas.clientWidth/canvas.clientHeight;
    camera.fov = 2*Math.atan(Math.min(.51,1.05/camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    refresh();
  }
  new ResizeObserver(resize).observe(canvas);
  function draw(now) {
    if (!reduced.matches && now-clock<32) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = Math.min(.05,(now-clock)/1000);
    clock = now;
    const ease = reduced.matches ? 1 : 1-Math.exp(-dt*6);
    camera.position.z += (-z-camera.position.z)*ease;
    camera.position.x += (x*.5-camera.position.x)*ease;
    camera.position.y += (y*.35-camera.position.y)*ease;
    camera.rotation.y = -camera.position.x*.29;
    camera.rotation.x = camera.position.y*.27;
    if (!reduced.matches) {
      token.rotation.y = Math.sin(now*.001)*.65;
      const p = dust.geometry.attributes.position;
      for (let i=0;i<p.count;i++) {
        const h = p.getY(i)+dt*[.23,-.6,.12,.15,.09][id];
        p.setY(i,h>6?-6:h< -6?6:h);
        p.setX(i,p.getX(i)+dt*.09*Math.sin(i+now*.001));
      }
      p.needsUpdate = true;
    }
    renderer.render(scene,camera);
    frame = reduced.matches ? 0 : requestAnimationFrame(draw);
  }
  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    frame=0;
    scene.traverse(obj => {
      obj.geometry?.dispose();
      for (const m of [obj.material].flat()) {
        m?.map?.dispose();
        m?.dispose();
      }
    });
    scene.clear();
    token = null;
    renderer.clear();
  }
  function progress() {
    const hint = collected.size===5 ? t('全ての光を集めました！|All lights found!|Весь свет собран!|已收集所有光！|¡Todas las luces reunidas!|جمعت كل الأضواء!') :
      t('ドラッグで見回す・光る C をタップ|Drag to look around · Tap the glowing C|Осмотр мышью · Нажмите на C|拖动环视 · 点击发光的 C|Arrastra para mirar · Toca la C|اسحب للنظر واضغط على حرف C');
    status(hint+'　'+collected.size+' / 5');
  }
  async function load(index,url) {
    stop();
    const request = generation;
    let texture;
    try {
      texture = await new T.TextureLoader().loadAsync(url);
    } catch {
      if (generation===request) status(t('風景を読み込めませんでした|Could not load scene|Ошибка загрузки|加载失败|Error al cargar|تعذر التحميل'));
      return;
    }
    if (generation!==request) return texture.dispose();
    texture.colorSpace = T.SRGBColorSpace;
    id=index;
    reset();
    resize();
    camera.position.set(0,0,reduced.matches?0:1);
    dust=particles(id);
    token=letter();
    token.scale.setScalar(.32);
    token.position.set([-.48,.58,-.65,.5,-.5][id],[.2,.04,-.33,.6,-.45][id],-9);
    token.material[0].emissive.setHex(0xffbe38);
    token.visible=!collected.has(id);
    scene.add(terrain(id,texture),dust,token,new T.HemisphereLight(0xffffff,0x8effff,2));
    if (id===3) towers(scene);
    progress();
    refresh();
  }
  canvas.onwheel = e => { e.preventDefault(); move(-e.deltaY*.004); };
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    start=last=e;
  };
  canvas.onpointermove = e => {
    if (!start) return;
    refresh();
    x = clamp(x+(last.clientX-e.clientX)*.006,1);
    y = clamp(y+(e.clientY-last.clientY)*.006,1);
    last=e;
  };
  canvas.onpointerup = e => {
    if (!start || Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>6 || !token?.visible) return;
    const rayPoint = {x:e.clientX/canvas.clientWidth*2-1,y:1-e.clientY/canvas.clientHeight*2};
    ray.setFromCamera(rayPoint,camera);
    const center = token.position.clone().project(camera);
    const distance = Math.hypot((center.x-rayPoint.x)*canvas.clientWidth,(center.y-rayPoint.y)*canvas.clientHeight)/2;
    if (distance < 24 || ray.intersectObject(token).length) {
      refresh();
      collected.add(id);
      token.visible=false;
      progress();
    }
  };
  canvas.onlostpointercapture = () => start=null;
  return {...seal,load,stop,move,reset};
}
