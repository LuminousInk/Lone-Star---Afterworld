// Hydroformed sheet-metal sections with continuous normals across the
// rolled seams. Stable topology lets different parts share one instanced draw.
import * as T from '../../vendor/three.module.min.js';

export function pressedPanel(radius=.077){
  const cube=new T.BoxGeometry(1,1,1,5,5,5);
  const {position,normal}=cube.attributes;
  const axis=new T.Vector3(),delta=new T.Vector3(),outer=.5-radius;
  const inner=new T.Vector3();
  for(let i=0;i<position.count;i++){
    axis.fromBufferAttribute(position,i);
    // Map edge vertices close to the fillet, leaving the centre flat.
    for(let k=0;k<3;k++){
      const a=axis.getComponent(k),t=Math.abs(a);
      axis.setComponent(k,Math.sign(a)*(t>.39?.5:t>.19?outer+.58*radius:outer));
    }
    inner.copy(axis).clampScalar(-outer,outer);
    delta.subVectors(axis,inner).normalize();
    axis.copy(inner).addScaledVector(delta,radius);
    position.setXYZ(i,axis.x,axis.y,axis.z);
    normal.setXYZ(i,delta.x,delta.y,delta.z);
  }
  return cube;
}
function turned(points,sides){
  const geo=new T.LatheGeometry(points.map(p=>new T.Vector2(p[0],p[1])),sides);
  geo.computeVertexNormals();return geo;
}
// Use lathed profiles on tractor tires, the reservoir and its retaining bands.
export const tire=turned([[.51,-.37],[.59,-.432],[.78,-.48],[.88,-.455],
  [.981,-.39],[1,-.29],[1,.29],[.981,.39],[.88,.455],[.78,.48],
  [.59,.432],[.51,.37],[.51,-.37]],36);
export const tanker=turned([[.0,-.534],[.52,-.533],[.82,-.513],[.91,-.489],[.986,-.435],[1,-.362],
  [1,.362],[.986,.435],[.91,.489],[.82,.513],[.52,.533],[.0,.534]],44);
export const bead=new T.TorusGeometry(1,.048,6,32);
export const rim=new T.CylinderGeometry(1,1,1,32);
export const bezel=new T.SphereGeometry(1,20,12);
export const panel=pressedPanel(.097);
