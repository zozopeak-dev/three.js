// SPDX-License-Identifier: MIT
const sceneBox=document.querySelector('#scene');const panel=document.querySelector('#panel');const title=document.querySelector('#scene-caption');const rendererStatus=document.querySelector('#renderer-status');
const state={mode:'palette',palette:'Lagoon',spread:0,layout:'Gallery',angle:0};
const palette={Lagoon:0x24cdb7,Orchid:0xaa79fb,Amber:0xf6a04c};
const configs={Gallery:[[-2,0],[0,0],[2,0]],Triangle:[[-1.4,1],[1.4,1],[0,-1.1]],Cluster:[[-1,0.65],[0,0],[1,-0.65]]};
const labels={palette:'Material picker',exploded:'Exploded view',layout:'Layout configurator'};
let geometryUpdate=()=>{};
function choice(items,value,fn,label){
 const list=document.createElement('div');list.className='actions';list.setAttribute('role','group');list.setAttribute('aria-label',label);
 for(const name of items){const button=document.createElement('button');button.type='button';button.textContent=name;button.dataset.option=name;button.setAttribute('aria-pressed',String(value===name));button.addEventListener('click',()=>{fn(name);for(const b of list.children)b.setAttribute('aria-pressed',String(b===button));manifest();});list.append(button);}
 return list;
}
function announceText(){return state.mode==='palette'?`Selected material: ${state.palette}`:state.mode==='exploded'?`Component separation: ${state.spread}%`:`Selected layout: ${state.layout}`;}
function manifest(){document.querySelector('#selection').value=announceText();geometryUpdate();}
function panelBuild(){
 panel.replaceChildren();const h=document.createElement('h2');h.id='panel-title';h.textContent=labels[state.mode];panel.append(h);
 const p=document.createElement('p');panel.append(p);
 if(state.mode==='palette'){
  p.textContent='Select a finish from the controls or pick its swatch directly in the 3D scene.';
  panel.append(choice(Object.keys(palette),state.palette,n=>state.palette=n,'Choose finish'));
 }else if(state.mode==='exploded'){
  p.textContent='Separate the three layers to make their assembly order easier to see.';
  const field=document.createElement('fieldset'),label=document.createElement('label'),slider=document.createElement('input');label.textContent='Layer separation';slider.type='range';slider.min='0';slider.max='100';slider.step='5';slider.value=String(state.spread);slider.id='spread';label.htmlFor=slider.id;slider.addEventListener('input',()=>{state.spread=+slider.value;manifest();});field.append(label,slider);panel.append(field);
  panel.append(choice(['Assembled','Exploded'],state.spread===0?'Assembled':state.spread===100?'Exploded':'',n=>{state.spread=n==='Assembled'?0:100;slider.value=String(state.spread);},'Set separation'));
  slider.addEventListener('input',()=>{for(const b of panel.querySelectorAll('button[data-option]'))b.setAttribute('aria-pressed',String((b.textContent==='Assembled'&&state.spread===0)||(b.textContent==='Exploded'&&state.spread===100)));});
 }else{
  p.textContent='Arrange the same objects three ways, then rotate the viewpoint to compare spacing.';
  panel.append(choice(Object.keys(configs),state.layout,n=>state.layout=n,'Choose layout'));
 }
 const output=document.createElement('output');output.id='selection';output.setAttribute('aria-live','polite');panel.append(output);
 const buttons=document.createElement('div');buttons.className='actions';buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Rotate viewpoint');
 for(const [text,angle] of [['Rotate left',-.35],['Reset view',0],['Rotate right',.35]]){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>{state.angle=angle===0?0:state.angle+angle;geometryUpdate();});buttons.append(b);}panel.append(buttons);title.textContent=labels[state.mode];manifest();
}
for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{state.mode=b.dataset.mode;state.angle=0;for(const item of document.querySelectorAll('[data-mode]'))item.setAttribute('aria-pressed',String(item===b));panelBuild();});
panelBuild();
const fallback=()=>{sceneBox.dataset.renderer='fallback';title.textContent='3D preview unavailable';rendererStatus.textContent='3D preview unavailable in this browser. Example controls still work.';};
try {
 const T=await import('./build/three.module.js');
 const scene=new T.Scene();scene.background=new T.Color(0x132843);scene.fog=new T.Fog(0x132843,14,32);
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
 const camera=new T.PerspectiveCamera(39,1,.1,60);sceneBox.append(r.domElement);r.domElement.setAttribute('aria-hidden','true');
 scene.add(new T.HemisphereLight(0xd8eeff,0x2a3d5c,2.3));const lamp=new T.DirectionalLight(0xfff0de,2.7);lamp.position.set(-3,6,4);scene.add(lamp);const blue=new T.DirectionalLight(0x729cfb,2);blue.position.set(5,2,-3);scene.add(blue);
 const floor=new T.GridHelper(28,28,0x4872a5,0x314d6f);floor.position.y=-.04;scene.add(floor);
 const materials=new Map();const mat=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.33,metalness:.23}));return materials.get(c);};
 const make=(g,c,x,y,z,target=scene)=>{const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);target.add(m);return m;};
 const modes={palette:new T.Group(),exploded:new T.Group(),layout:new T.Group()};scene.add(...Object.values(modes));
 const center=make(new T.TorusKnotGeometry(.86,.28,112,18),palette.Lagoon,0,1.43,0,modes.palette);center.rotation.set(.38,.14,.18);
 make(new T.CylinderGeometry(1.2,1.38,.28,48),0x253e64,0,.15,0,modes.palette);
 const swatches=Object.entries(palette).map(([name,c],i)=>{const m=make(new T.SphereGeometry(.24,24,15),c,(i-1)*.83,.36,1.75,modes.palette);m.userData.choice=name;return m;});
 const shell=[make(new T.BoxGeometry(2.65,.30,1.65),0x2cc7ba,0,.23,0,modes.exploded),make(new T.BoxGeometry(2.32,.30,1.4),0x8e75fa,0,.58,0,modes.exploded),make(new T.BoxGeometry(2.52,.30,1.53),0xf4a251,0,.93,0,modes.exploded)];
 shell.forEach((m,i)=>m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:[0x9bfae2,0xcec1ff,0xffddad][i]}))));
 const layout=[new T.BoxGeometry(1.05,1.0,1.05),new T.CylinderGeometry(.49,.58,1.36,30),new T.DodecahedronGeometry(.68)].map((geo,i)=>make(geo,Object.values(palette)[i],0,[.52,.69,.69][i],0,modes.layout));
 const draw=()=>{const w=sceneBox.clientWidth,h=sceneBox.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();r.setSize(w,h,false);r.render(scene,camera);};
 geometryUpdate=()=>{for(const [key,m] of Object.entries(modes))m.visible=key===state.mode;const d=sceneBox.clientWidth<500?8.7:8.1;const a=state.angle+.46;camera.position.set(Math.sin(a)*d,4.4,Math.cos(a)*d);camera.lookAt(0,1.05,0);
  center.material=mat(palette[state.palette]);swatches.forEach(m=>m.scale.setScalar(m.userData.choice===state.palette?1.36:1));
  shell.forEach((m,i)=>{m.position.y=.23+i*(.35+1.14*state.spread/100);});
  layout.forEach((m,i)=>{[m.position.x,m.position.z]=configs[state.layout][i];});draw();};
 new ResizeObserver(geometryUpdate).observe(sceneBox);
 const ray=new T.Raycaster();const point=new T.Vector2();
 r.domElement.addEventListener('click',e=>{if(state.mode!=='palette')return;const rect=r.domElement.getBoundingClientRect();point.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);ray.setFromCamera(point,camera);const hit=ray.intersectObjects(swatches,false)[0];if(hit){const button=[...panel.querySelectorAll('[data-option]')].find(b=>b.dataset.option===hit.object.userData.choice);button?.click();}});
 r.domElement.addEventListener('webglcontextlost',fallback);
 sceneBox.dataset.renderer='webgl';rendererStatus.textContent='3D ready. Try the controls, or select a visible material swatch in the first scene.';geometryUpdate();
}catch{fallback();}
