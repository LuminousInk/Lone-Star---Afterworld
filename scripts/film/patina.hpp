#pragma once
#include "atmosphere.hpp"

struct Paint{
    V n,flat,tint;
    float rough,metal,burn,clear;
    int kind;
};

inline Paint patina(const Set& s,const RTCRayHit& hit,V ray,V world,bool extra){
    const auto& h=hit.hit;
    const auto& piece=s.places[h.instID[0]];
    const Model& mesh=s.models[piece.index];
    const auto tri=mesh.indices[h.primID];
    auto &a=mesh.mesh[tri.x], &b=mesh.mesh[tri.y], &c=mesh.mesh[tri.z];
    const float u=h.u,v=h.v,w=1-u-v;
    V flat=normal(piece.normals*V(h.Ng_x,h.Ng_y,h.Ng_z));
    if(dot(flat,ray)>0)flat=-flat;
    V n=normal(piece.normals*(w*a.n+u*b.n+v*c.n));
    if(dot(n,flat)<0)n=-n;
    if(dot(n,ray)>.001f)n=flat;
    V color=w*a.color+u*b.color+v*c.color;
    vec4 params=w*a.finish+u*b.finish+v*c.finish;
    float rough=params.x,metal=params.y,wear=params.z,glow=params.w;
    const float footprint=hit.ray.tfar*s.footprint;
    int k=a.kind;
    if(a.texture>0){
        const vec2 uv=w*a.uv+u*b.uv+v*c.uv;
        float area=length(cross(b.p-a.p,c.p-a.p))*sq(piece.scale);
        vec2 dx=b.uv-a.uv,dy=c.uv-a.uv;
        float texel=sqrtf(abs(dx.x*dy.y-dx.y*dy.x)/(area+.0000001f));
        float oblique=1.f/(.54f+abs(dot(n,ray)));
        color*=s.textures[U(a.texture)].sample(uv,.75f*texel*oblique*footprint);
        if(k==5){
            float scan=sin(uv.y*1552.f)*ramp(.003f,.0005f,texel*footprint);
            glow*=.97f+.12f*scan+.044f*sin(uv.y*13.f+s.today->lens.time*7.f);
        }
    }
    V p=(w*a.p+u*b.p+v*c.p)*(piece.scale/a.size);
    float clear=0;
    if(k==6||k==9){
        clear=k==9?.53f:.73f;
        const V g=world*4.4f+V(0,0,s.today->lens.time*.5f);
        if(k==9)n=normal(n+.25f*(V(noise(g),.5,noise(g*1.5f))-.5f));
    }
    if(k==12){
        // Near-field ripple travelling away from the leaf as it lands.
        const float time=s.today->lens.time;
        const float q=glm::max(.001f,sqrtf(world.x*world.x+world.z*world.z));
        const float wake=(time-1.23f)*.371f-q;
        float wave=.14f*ramp(-.027f,.008f,wake)*cosf(143*wake)*expf(-11.f*abs(wake)-2.71f*q);
        const V wind=V(time*.278f,.41,-.253f*time);
        float v=noise(world*8.7f+wind),l=noise(world*36.1f-wind);
        n=normal(n+V(.027f*(v-.5f)+world.x*wave/q,0,.012f*(l-.5f)+world.z*wave/q));
        clear=.119f;
    }
    if(k==13){
        // Macro skin uses centimetres. Pores sit inside patches of pigment.
        float patch=fbm(p*V(2.211,3.34,1.478),4);
        float crease=noise(p*V(11.23,19.68,3.11));
        float grain=noise(p*50.31f);
        float pore=ramp(.579f,.858f,grain);
        float fleck=noise(p*V(8.42,5.016,6.1));
        color*=.718f+.531f*patch+.263f*crease+.324f*(grain-.5f)-.473f*pore;
        color=mix(color,V(.091,.019,.009),.38f*ramp(.657,.822,fleck));
        rough+=.136f*(grain-.5f)+.106f*(patch-.5f);
        n=normal(n+V(crease-.5f,pore-.126f,.5f-grain)*.149f);
    }
    if(extra&&k!=8&&k!=5&&k!=12&&k!=13&&k!=14&&glow<.4f){
        const float band=ramp(.035f,.002f,footprint);
        float broad=noise(p*.92f),patch=noise(p*4.6f);
        float chip=noise(p*27.f);
        float grit=band*(noise(p*196.f)-.5f);
        float fine=band*(noise(p*412.f)-.5f);
        if(k==2||k==3||k==7){
            const V cut=p*V(.68,1.06,.69);
            float f=fbm(cut+V(p.y*.09f),4),stone=noise(p*11.25f);
            const float scree=ramp(.46f,.94f,.31f*chip+.31f*stone+.38f*patch);
            color*=.46f+.46f*patch+.28f*broad+.32f*grit+.32f*fine;
            color*=mix(V(.58,.50,.45),V(1.58,1.33,1.14),ramp(.28,.73,f));
            color=mix(color,color*V(.45,.375,.295),scree);
            float pits=ramp(.68f,.81f,chip+.50f*grit);
            color*=1.f-pits*.51f;
            if(k==3){
                float seams=abs(fbm(p*V(1.3,1,.57)+V(p.x*.51f),4)-.56f);
                color*=1.f-.72f*ramp(.018f,.003f,seams)*band;
                color+=V(.124,.062,.03)*(ramp(.67f,.86f,broad)*.51f+.31f*patch*patch);
            }
            V bumps=V(stone,patch,chip)+V(grit,0,fine);
            n=normal(n+(.14f+band*.41f)*(bumps-.5f));
        }else if(k==11){
            const vec2 uv=w*a.uv+u*b.uv+v*c.uv;
            const float x=uv.x-.5f,d=abs(x)*2.f;
            const float ribs=(uv.y+d*.1031f+.061f*d*d+.019f*chip)*19;
            const float stalk=ramp(.049f,.002f,d);
            const float vein=ramp(.076f,.009f,abs(fract(ribs)-.5f))*ramp(.12f,.79f,1-d);
            const float lit=.61f+chip*.39f+.195f*grit+.19f*patch;
            color*=lit*(1.06f-.34f*d);
            color+=V(.27,.061,.013)*(stalk+.56f*vein);
            const float freckle=ramp(.673f,.873f,.611f*fine+.79f*patch+.24f*chip);
            color*=1.f-.78f*freckle;
            n=normal(n+(.043f+.124f*vein)*V(chip-.5f,grit,fine));
            rough+=.058f*chip+.047f*fine;
        }else if(k==4){
            V bark=p*V(41.15f,1.5f,36.1f);
            float rings=fbm(bark+V(patch*.44f),4);
            color*=.18f+.71f*rings+.61f*patch+.41f*chip+.21f*grit;
            color*=1.f-.55f*ramp(.69,.8,rings);
            n=normal(n+V(rings-.5f,grit*.21f,chip-.5f)*.29f);
        }else{
            // Oxidation sits beneath the top coat. Exposed edges have a
            // narrower specular lobe, pits and old paint are rougher.
            float erosion=.28f*broad+.27f*patch+.28f*chip+.17f*(grit+.5f)+.16f*fine;
            float strength=wear*(k==1?.65f:1.f);
            float spots=ramp(.607f,.722f,erosion)*strength;
            // Short worn through nicks and longer, shallower scrapes. Break
            // the latter across the fibres so they do not read as cables.
            const V grain(p.x-.192f*p.y,p.y+.163f*p.z,p.z+.266f*p.y);
            float scars=abs(noise(grain*V(141.f,7.3f,79.f)+V(chip*.34f))-.447f);
            const float scuff=ramp(.33f,.71f,patch)*ramp(.23f,.64f,chip+.42f*fine);
            float scratches=ramp(.031f,.004f,scars)*scuff*band*strength;
            if(a.texture>0)scratches*=.49f;
            if(k==1&&metal<.12f)scratches*=.07f;
            color*=1.f+strength*(.39f*(broad-.5f)+.41f*(patch-.5f)+.42f*(chip-.5f)+.36f*grit+.31f*fine);
            color=mix(color,V(.197,.055,.015)*(.42f+patch),spots*sat(metal*2.6f));
            float bare=sat(scratches+strength*ramp(.71f,.85f,erosion));
            color=mix(color,V(.38,.328,.262),bare*.81f);
            rough+=strength*((patch-.5f)*.18f+.13f*grit+.15f*spots-.29f*bare);
            metal=mix(metal,.77f,bare*.74f);
            n=normal(n+strength*(.038f+.055f*spots)*V(chip-.5f,grit,fine));
        }
    }
    if(k==1&&glow>.1f)glow*=2.65f;
    if(k==10)glow=1;
    return {n,flat,max(color,V(0)),glm::clamp(rough,.085f,1.f),sat(metal),glow,clear,k};
}

struct Sample{
    V emulsion;
    float d;
    float occlusion;
};
struct Lighting{
    const Set& s;
    const Weather& air;
    const Rig& r;
    const Frame& f;
    int ao;
    Lighting(Set& source,Weather& atmosphere,int probes):
        s(source),air(atmosphere),r(source.rig),f(*s.today),ao(probes){}
    float shade(V p,V n,float distance,RNG& rng)const{
        if(!ao||!r.ao)return 1;
        V a=normal(cross(n,abs(n.y)<.9f?V(0,1,0):V(1,0,0)));
        const V b=cross(n,a);
        auto u=rng.next()*pi*2;
        float x=cosf(u),y=sinf(u);
        float darkness=0.f;
        for(int i=0;i<ao;i++){
            const float h=(i+rng.next())/ao;
            V dir=n*sqrtf(h)+(x*a+y*b)*sqrtf(1.f-h);
            float length=r.ao*(.043f+glm::min(distance*.038f,.55f))*(.29f+1.95f*rng.next());
            if(s.blocked(p,dir,length))darkness+=1.f;
            float tmp=x;
            x=-.737369f*x-.67549f*y;
            y=.67549f*tmp-.737369f*y;
        }
        return 1.f-.84f*darkness/ao;
    }
    static V brdf(V n,V view,V l,V diffuse,V f0,float rough,float spread,float nv){
        float nl=sat(dot(n,l));
        if(nl<=0)return V(0);
        const V H=normal(view+l);
        float nh=sat(dot(n,H)),vh=sat(dot(view,H));
        float rr=glm::min(1.f,rough*rough+spread);
        float alpha2=rr*rr;
        float d=alpha2/(.00000045f+sq(nh*nh*(alpha2-1.f)+1.f));
        V fres=f0+(1.f-f0)*powf(1-vh,5);
        float k=sq(rough+1.f)*.125f;
        float g=1.f/(4.f*mix(nl,1.f,k)*mix(nv,1.f,k));
        return nl*(diffuse+fres*(d*g));
    }
    V reflectance(V p,V d,bool canopy)const{
        RTCRayHit h;
        if(!s.hit(p,d,h,22.f)){
            if(canopy){
                // In the jungle the open sky breaks into sunlit gaps in
                // the canopy. Preserve the actual leaf silhouettes first.
                V st=d*V(9.34f,16.f,6.41f)+V(.14f*f.lens.time,5.35f,3.75f);
                const float patch=fbm(st,4);
                const float up=ramp(-.64f,.48f,d.y+patch*.82f-.35f);
                const float gaps=ramp(.474f,.671f,patch);
                V mist=mix(V(.007f,.017f,.013f),V(.061f,.191f,.146f),up);
                return mist+V(1.326f,1.864f,1.541f)*gaps*up;
            }
            return d.y<-.01f?r.bounce:air.sky(d,f.lens.time,false);
        }
        V w=p+d*h.ray.tfar;
        auto k=patina(s,h,d,w,false);
        float up=k.n.y*.5f+.5f;
        V key=r.power*sat(dot(k.n,r.sun))*.51f;
        return k.tint*(k.burn+mix(r.bounce,r.fill,up)+key);
    }
    Sample cast(V origin,V ray,RNG& rng)const{
        RTCRayHit h;
        const bool found=s.hit(origin,ray,h,6000.f);
        float t=found?h.ray.tfar:6000.f;
        float length=t*dot(s.frame.front,ray);
        if(!found)return {air.wind(air.sky(ray,f.lens.time),origin,ray,t,f),length,1.f};
        V p=origin+t*ray;
        const Paint k=patina(s,h,ray,p,true);
        V n=k.n;
        const V offset=p+k.flat*glm::max(.00024f,t*.000006f);
        V diff=k.tint*(1-k.metal);
        V f0=mix(V(.044f),k.tint,k.metal);
        float nv=glm::max(.001f,dot(-ray,n));
        float facing=ramp(-.76f,.89f,n.y);
        V refl=reflect(ray,n);
        float fres=.031f+.969f*powf(1.f-nv,5);
        V ambient=mix(r.bounce,r.fill,facing)*diff;
        V sheen=mix(r.bounce,r.fill,ramp(-.31f,.44f,refl.y));
        if(k.rough<.36f||k.clear>0){
            V reflected=reflectance(offset,refl,k.kind==14);
            sheen=mix(sheen,reflected,ramp(.4,.09,k.rough));
        }
        V env=mix(f0,V(1),fres*(1.f-k.rough*.81f))*sheen;
        V direct(0);
        float wrap=sat(dot(n,r.sun));
        if(wrap>0&&vlen(r.power)>.0001f&&!s.blocked(offset,r.sun,2550.f))
            direct+=r.power*brdf(n,-ray,r.sun,diff,f0,k.rough,r.disc*.76f,nv);
        if(k.kind==13){
            direct+=V(.97,.397,.174)*diff*r.power*(.051f+.106f*sat(-dot(n,r.sun)));
        }
        if(k.kind==11&&wrap==0){
            // A thin red leaf transmits some of the backlight. Flip the
            // shadow-ray origin so the leaf does not block its own veins.
            float facing=-dot(n,r.sun);
            if(!s.blocked(p-k.flat*glm::max(.00028f,t*.000008f),r.sun,150.f)){
                float rim=.37f+.94f*powf(sat(dot(-ray,-r.sun)),5.f);
                direct+=r.power*diff*(.81f*rim*facing);
            }
        }
        if(vlen(r.back)>.00001f)
            direct+=r.back*brdf(n,-ray,r.rim,diff,f0,k.rough,.15,nv);
        for(const auto& light:f.lamps){
            V d=light.p-p;
            float d2=vlen(d);
            if(d2>sq(light.range)||dot(d,n)<=0)continue;
            float dist=sqrtf(d2);
            V l=d/dist;
            if(light.shadow>.5f&&s.blocked(offset,l,dist-light.radius))continue;
            float power=sq(1-d2/sq(light.range))/(d2+sq(light.radius));
            direct+=light.flux*power*brdf(n,-ray,l,diff,f0,k.rough,light.radius/dist,nv);
        }
        const float emit=sat(k.burn*lum(k.tint)*5.f);
        float ambientWeight=sat((lum(ambient+env)+.14f*lum(direct))/(lum(ambient+env+direct)+.0003f));
        float occl=1;
        if(emit<.85f&&ambientWeight>.035f&&t*r.fog<2.5f)
            occl=mix(1.f,shade(offset,n,t,rng),ambientWeight*(1-emit));
        V c=ambient+env*(1.f-.42f*k.rough)+direct+k.tint*k.burn;
        if(k.kind==14)c+=sheen*(.164f+.384f*fres);
        // Silvered glass. In a dark cab the reflection dominates the
        // secondary image from the unsilvered front face.
        if(k.kind==15){
            c=sheen*k.tint+.0041f*min(direct,V(3.f))+.014f*r.fill;
            occl=1.f;
        }
        if(k.clear>0.f){
            RTCRayHit behind;V q=origin+(t+.001f)*ray;
            V inner=r.bounce*.09f;
            if(s.hit(q,ray,behind,6.f)){
                auto b=patina(s,behind,ray,q+ray*behind.ray.tfar,false);
                inner=b.tint*(b.burn+r.fill+sat(dot(b.n,r.sun))*r.power*.55f);
            }
            c+=inner*k.clear*(1-fres);
        }
        if(r.fog>0){
            float thick=1-expf(-t*r.fog*(1.f-.66f*ramp(0,69,p.y)));
            c=mix(c,air.air(ray,t,f.lens.time),thick);
            occl=mix(occl,1.f,thick);
        }
        return {air.wind(c,origin,ray,t,f),length,occl};
    }
};
