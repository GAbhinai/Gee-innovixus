// Pre-render the three parametric studies for the landing page.
import sharp from "sharp";
const { sin, cos, PI, hypot, max, min } = Math;
const unit = v => v.map(n => n / hypot(...v));
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
const paths = [
  t => [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.14*sin(3*t)],
  t => [2.55*cos(t),1.55*sin(2*t),1.3*sin(t)],
  t => [(2+.62*sin(5*t))*cos(t),(2+.62*sin(5*t))*sin(t),.93*cos(5*t)]
];
for (const [id,path] of paths.entries()) {
  const size = 1800, pixels = Buffer.alloc(size*size*4);
  const depth = new Float32Array(size*size).fill(-10);
  const ribs = [204,148,172][id];
  const scale = 228;
  for(let i=0;i<ribs*36;i++){
    const t = i*PI*2/(ribs*36), center = path(t);
    const tangent = unit(path(t+.0001).map((v,k)=>v-center[k]));
    const u = unit(cross(tangent,[0,0,1])), v = cross(tangent,u);
    const phase = t*ribs, radius = .825+.047*cos(phase);
    const slope = .98*sin(phase);
    for(let j=0;j<1800;j++){
      const a=j*PI/900;
      const normal=u.map((n,k)=>n*cos(a)+v[k]*sin(a));
      const [x,y,z]=center.map((n,k)=>n+normal[k]*radius);
      const p=Math.round(900+scale*(x*cos(.29)-y*sin(.29)))+size*Math.round(900+scale*(x*sin(.29)+y*cos(.29)+.28));
      if(depth[p]>=z) continue;
      const [nx,ny,nz]=normal.map((n,k)=>(n+slope*tangent[k])/Math.sqrt(1+slope*slope));
      const light=max(0,-.54*nx-.70*ny+.46*nz);
      const shine= max(0,-.32*nx-.41*ny+.853*nz)**14;
      const ao=min(1,.79+.16*z)*(.86+.14*cos(phase));
      const value=ao*(.48+.95*light+.24*max(0,nx));
      const r=min(255,330*value+55*shine),g=min(255,87*value**1.8+91*shine),b=min(255,23*value**2+92*shine);
      for(const offset of [0,1,size,size+1]){
        const q=p+offset;
        if(depth[q]>=z) continue;
        depth[q]=z;
        pixels.set([r,g,b,255],4*q);
      }
    }
  }
  await sharp(pixels,{raw:{width:size,height:size,channels:4}}).resize(1150).webp({quality:94}).toFile('public/form-'+id+'.webp');
}
