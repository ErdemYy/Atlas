import { useEffect,useRef } from 'react';
import { AmbientLight, BufferGeometry, Color, DirectionalLight, InstancedMesh, LineBasicMaterial, LineDashedMaterial, LineSegments, Matrix4, Mesh, MeshPhongMaterial, PerspectiveCamera, Raycaster, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { geoDistance, geoInterpolate } from 'd3-geo';
import type { Item, Point } from './catalog';
import { coordinates,xyz,type World } from './geo';

export type GlobeProps={world:World;markers:Item[];focus:Point; atlas:boolean; auto:boolean;speed:number; quality:string; onPick:(p:Point)=>void;onMarker:(item:Item)=>void;onError:()=>void;route?:Point[]};
const spherePoint=(p:Point,r=1)=>new Vector3(...xyz(p,r));
function lineGeometry(lines:number[][][],radius:number) {
  const vectors:Vector3[]=[];
  for(const line of lines) for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    const interpolate=geoInterpolate([a[0],a[1]],[b[0],b[1]]);
    const steps=Math.ceil(geoDistance([a[0],a[1]],[b[0],b[1]])/0.045);
    for(let j=0;j<steps;j++){
      const [x,y]=interpolate(j/steps), [u,v]=interpolate((j+1)/steps);
      vectors.push(spherePoint({lat:y,lon:x},radius),spherePoint({lat:v,lon:u},radius));
    }
  }
  return new BufferGeometry().setFromPoints(vectors);
}
export default function Globe(props:GlobeProps) {
  const host=useRef<HTMLDivElement>(null);
  const active=useRef(props);
  const setFocus=useRef<(point:Point)=>void>(()=>{});
  const invalidate=useRef<()=>void>(()=>{});
  useEffect(()=>{active.current=props;invalidate.current();},[props]);
  useEffect(()=>{setFocus.current(props.focus);},[props.focus]);
  const {world,markers,atlas,quality,route}=props;
  useEffect(()=>{
    const root=host.current;
    if(!root) return;
    let renderer:WebGLRenderer;
    try { renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); }
    catch {active.current.onError();return;}
    const canvas=renderer.domElement;
    canvas.setAttribute('aria-label','Etkileşimli üç boyutlu Dünya');
    root.append(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,quality==='Yüksek'?2:1.55));
    const scene=new Scene();
    const camera=new PerspectiveCamera(34,1,0.05,30);
    const controls=new OrbitControls(camera,canvas);
    controls.enablePan=false;
    controls.enableDamping=false;
    controls.rotateSpeed=0.65;
    controls.zoomSpeed=0.8;
    controls.minDistance=1.55;
    controls.maxDistance=6.8;
    const radial = new Vector3();
    setFocus.current=(point)=>{
      radial.copy(spherePoint(point,3.83));
      camera.position.copy(radial);
      controls.update();
    };
    setFocus.current(active.current.focus);
    const geometry=new SphereGeometry(1,quality==='Yüksek'?96:68,quality==='Yüksek'?56:40);
    const material=new MeshPhongMaterial({color:new Color('#ffffff'),shininess:atlas?7:15,specular:new Color(atlas?'#566b6d':'#374849')});
    const earth=new Mesh(geometry,material);
    scene.add(earth,new AmbientLight('#eefaff',1.25));
    const sun=new DirectionalLight('#fff4dd',1.65);
    sun.position.set(3,4,3);
    scene.add(sun);
    const edge=new DirectionalLight('#bde9ff',0.5);
    edge.position.set(-2,1,-3);
    scene.add(edge);
    const atmosphere=new ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`varying vec3 n; varying vec3 eye; void main(){vec4 p=modelViewMatrix*vec4(position,1.0); n=normalize(normalMatrix*normal); eye=-p.xyz; gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec3 n; varying vec3 eye; void main(){float rim=pow(1.0-max(dot(normalize(n),normalize(eye)),0.0),4.2); gl_FragColor=vec4(0.67,0.90,0.97,rim*0.55);}`
    });
    const haze=new Mesh(geometry,atmosphere);
    haze.scale.setScalar(1.012);
    scene.add(haze);
    const borderGeom=lineGeometry(world.borders.coordinates,1.003);
    const borderMat=new LineBasicMaterial({color:atlas?'#51717a':'#e7eee7',transparent:true,opacity:world.boundaries ? .65 : atlas ? .4 : .29});
    scene.add(new LineSegments(borderGeom,borderMat));
    const detailedLines: LineSegments<BufferGeometry, LineBasicMaterial>[] = [];
    if (world.boundaries) {
      const { administrative, disputed, claim } = world.boundaries;
      for (const [layer, color, dash, gap] of [
        [administrative, '#748c97', .006, .004],
        [disputed, '#ffc371', .009, .005],
        [claim, '#f29054', .004, .004],
      ] as const) {
        const geometry = lineGeometry(layer.coordinates, 1.004);
        const material = new LineDashedMaterial({color, dashSize:dash, gapSize:gap, transparent:true, opacity:.95});
        const strokes = new LineSegments(geometry, material);
        strokes.computeLineDistances();
        detailedLines.push(strokes);
        scene.add(strokes);
      }
    }
    let routeGeom:BufferGeometry|undefined;
    let routeMat:LineBasicMaterial|undefined;
    if(route && route.length>1) {
      routeGeom=lineGeometry([route.map(p=>[p.lon,p.lat])],1.013);
      routeMat=new LineBasicMaterial({color:'#1d858c'});
      scene.add(new LineSegments(routeGeom,routeMat));
    }
    const markerGeom=new SphereGeometry(.016,12,8);
    const markerMat=new MeshPhongMaterial({color:'#f4ffff',emissive:'#35939b',emissiveIntensity:0.55});
    const nodes=markers.length?new InstancedMesh(markerGeom,markerMat,markers.length):null;
    if(nodes){
      const transform=new Matrix4();
      markers.forEach((item,index)=>{
        transform.makeTranslation(...xyz(item,1.018));
        nodes.setMatrixAt(index,transform);
      });
      scene.add(nodes);
    }
    let disposed=false;
    let textured=false;
    let visible=true;
    let frame=0;
    let invalid=true;
    let lastFrame=0;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const render=(time:number)=>{
      if(disposed||document.hidden||!visible)return;
      const auto=active.current.auto&&!reduce.matches;
      if(auto){
        controls.autoRotate=true;
        controls.autoRotateSpeed=active.current.speed;
        controls.update(Math.min(Math.max((time-lastFrame)/1000,0),0.05));
        lastFrame=time;
      } else controls.autoRotate=false;
      if(invalid||auto){renderer.render(scene,camera);if(textured)canvas.dataset.ready='true';invalid=false;}
    };
    const loop=(time:number)=>{
      frame=0;
      render(time);
      if(!frame&&!disposed&&visible&&!document.hidden&&active.current.auto&&!reduce.matches)frame=requestAnimationFrame(loop);
    };
    const request=()=>{invalid=true;if(!frame&&!disposed&&visible&&!document.hidden){lastFrame=performance.now();frame=requestAnimationFrame(loop);}};
    invalidate.current=request;
    const visibilityChange=()=>request();
    document.addEventListener('visibilitychange',visibilityChange);
    reduce.addEventListener('change',visibilityChange);
    controls.addEventListener('change',request);
    const texture=new TextureLoader().load(atlas?'/media/earth-atlas.webp':'/media/earth-color.webp',loaded=>{
      if(disposed){loaded.dispose();return;}
      loaded.colorSpace=SRGBColorSpace;
      material.map=loaded;
      textured=true;
      material.needsUpdate=true;
      request();
    },undefined,()=>active.current.onError());
    const resize=new ResizeObserver(()=>{
      const w=root.clientWidth,h=root.clientHeight;
      if(!w||!h)return;
      camera.aspect=w/h;
      camera.fov=w/h<1?39:34;
      camera.updateProjectionMatrix();
      renderer.setSize(w,h);
      request();
    });
    resize.observe(root);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();});
    visibility.observe(root);
    request();
    const down=new Map<number,[number,number]>();
    let moved=false;
    const onDown=(e:PointerEvent)=>{if(!down.size)moved=false;down.set(e.pointerId,[e.clientX,e.clientY]);if(down.size>1)moved=true;};
    const onMove=(e:PointerEvent)=>{const from=down.get(e.pointerId);if(from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>6)moved=true;};
    const onCancel=(e:PointerEvent)=>{down.delete(e.pointerId);moved=true;};
    const ray=new Raycaster();
    const click=(e:PointerEvent)=>{
      const from=down.get(e.pointerId);
      down.delete(e.pointerId);
      if(!from||moved||down.size||Math.hypot(e.clientX-from[0],e.clientY-from[1])>6)return;
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
      const land=ray.intersectObject(earth)[0];
      const target=nodes?ray.intersectObject(nodes)[0]:undefined;
      if(target?.instanceId!==undefined&&(!land||target.distance<land.distance)){
        active.current.onMarker(markers[target.instanceId]);
        return;
      }
      if(land)active.current.onPick(coordinates(land.point.x,land.point.y,land.point.z));
    };
    const lost=(e:Event)=>{e.preventDefault();active.current.onError();};
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('pointerdown',onDown);
    canvas.addEventListener('pointermove',onMove);
    canvas.addEventListener('pointerup',click);
    canvas.addEventListener('pointercancel',onCancel);
    return ()=>{
      disposed=true;
      setFocus.current=()=>{};invalidate.current=()=>{};
      document.removeEventListener('visibilitychange',visibilityChange);reduce.removeEventListener('change',visibilityChange);
      cancelAnimationFrame(frame);
      resize.disconnect();visibility.disconnect();controls.dispose();
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.remove();
      geometry.dispose();material.dispose();atmosphere.dispose();texture.dispose();borderGeom.dispose();borderMat.dispose();nodes?.dispose();markerGeom.dispose();markerMat.dispose();routeGeom?.dispose();routeMat?.dispose();renderer.dispose();renderer.forceContextLoss();
      for (const {geometry,material} of detailedLines) { geometry.dispose(); material.dispose(); }
    };
  },[world,markers,atlas,quality,route]);
  return <div className="globe-canvas" ref={host}/>;
}
