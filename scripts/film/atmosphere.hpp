#pragma once
#include "set.hpp"

// A dome sampled with extra angular resolution at the horizon. Bake light
// through the storm once per shot, then move the camera independently.
struct Weather {
    const Rig& r;
    Negative clouds;
    float vapor(V p,int detail)const{
        const float h=p.y-1.44f;
        if(h<0||h>1)return 0;
        p*=V(.84,1.69,1.30);
        p.z+=.42f*p.x;
        p+=(noise(p*2.1f)-.5f)*V(.22,.18,.11);
        float cut=.37f*(1.f-ramp(0,.12,h))+.38f*ramp(.66f,1,h)+.39f*sq(h-.41f);
        float d=fbm(p,detail)-.637f+.21f*r.weather-cut;
        return ramp(-.014,.095,d);
    }
    V bank(V dir,int steps,float jitter)const{
        if(dir.y<.025f)return V(0,0,1);
        float start=1.44f/dir.y,delta=(2.44f/dir.y-start)/steps;
        V c(0,0,1);
        for(int i=0;i<steps&&c.z>.008f;i++){
            const float dist=start+delta*(i+jitter);
            const V p=dir*dist;
            float rho=vapor(p,6);
            if(rho<.003f)continue;
            float shade=0;
            for(float k:{.042f,.091f,.194f,.405f,.86f})shade+=k*vapor(p+r.sun*k,k>.2f?3:5);
            float alpha=1-expf(-rho*12.f*delta);
            float light=expf(-shade*4.3f);
            float h=sat(p.y-1.44f);
            c.x+=alpha*c.z*(light+.51f*expf(-shade*22.f))*(.57f+.56f*h);
            c.y+=alpha*c.z*(.23f+.69f*h);
            c.z*=1-alpha;
        }
        return mix(V(0,0,1),c,ramp(.033,.17,dir.y));
    }
    Weather(const Rig& rig,int detail):r(rig){
        if(r.weather<=0||!detail)return;
        const int w=detail*6,h=detail;
        clouds=Negative(w+1,h);
        #pragma omp parallel for schedule(dynamic, 2)
        for(int y=0;y<h;y++){
            float alt=sq(y/float(h-1))*1.5707963f;
            for(int x=0;x<w;x++){
                float a=pi*(2.f*x/w-1.f);
                V p=V(sinf(a)*cosf(alt),sinf(alt),-cosf(a)*cosf(alt));
                clouds.pixels[y*(w+1)+x]=bank(p,detail>249?36:18,rnd(x+y*(w+1)));
            }
            clouds.pixels[y*(w+1)+w]=clouds.pixels[y*(w+1)];
        }
    }
    V sky(V d,float time,bool full=true)const{
        float h=sat(d.y);
        float delta=vlen(d-r.sun);
        const float glow=expf(-delta*5.5f);
        V sky=mix(r.horizon,r.sky,ramp(-.08,.64,h+.205f*sqrtf(h)));
        sky+=r.power*(glow*.088f+.010f/(.024f+delta));
        if(!full)return sky;
        if(r.stars>0&&h>.04f){
            const V a=d*518.f;
            const ivec3 i=floor(a);
            float l=rnd(i.x*97u+i.y*4741u+i.z*282367u);
            if(l>.996)sky+=V(1,.925,.86)*r.stars*ramp(.04,.26,h)*expf(-23.f*vlen(fract(a)-.5f))*(l-.995f)*450.f;
        }
        const float disc=ramp(r.disc+.0015f,r.disc*.94f,sqrtf(delta));
        if(r.disc>.001f)sky+=r.power*V(1.22,1.47,2.38)*disc*5.5f;
        if(clouds.w&&h>0){
            V a=clouds.sample(fract(.5f+.5f/pi*atan2f(d.x,-d.z)+time*.00014f)*(clouds.w-1),
                             sqrtf(asinf(h)/1.5707963f)*(clouds.h-1));
            V sun=r.power*(.125f+.21f*glow);
            V haze=r.sky*.79f+r.horizon*.107f;
            sky=sky*a.z+a.x*sun+a.y*haze+r.power*(glow*.023f);
        }
        return sky;
    }
    V air(V dir,float range,float t)const{
        float glow=expf(-vlen(dir-r.sun)*6.f);
        float height=ramp(.06f,.46f,dir.y);
        return mix(r.air,r.sky,height*.7f)+r.power*glow*(.105f+.14f*expf(-vlen(dir-r.sun)*27.f));
    }
    V wind(V c,V eye,V dir,float d,const Frame& f)const{
        float drift=f.lens.time;
        if(r.fog>0&&r.dust>0){
            float horizon=1-ramp(-.03,.14,dir.y);
            float m=glm::min(d,20.f/(r.fog*22.f));
            float density=sat(m*r.fog*3.f)*r.dust*horizon;
            if(density>.005f){
                V p=(eye+dir*m*.45f)*r.fog*V(4.4,34.9,4.4);
                p.x+=drift*.22f;p.y+=.027f*drift;
                const float n=fbm(p,4);
                c=mix(c,air(dir,d,drift)*1.1f,sat(density*ramp(.42,.77,n)));
            }
        }
        // Local elliptical billows. Integrate the visible chord, respecting
        // occlusion by the road, buildings and moving wheels.
        for(auto& w:f.mist){
            V z=(eye-w.p)/w.r,b=dir/w.r;
            float inv=1/dot(b,b);
            float u=-dot(z,b)*inv;
            float l=1-vlen(z+b*u);
            if(l<=0)continue;
            float halfChord=sqrtf(l*inv);
            float a=glm::max(0.f,u-halfChord),stop=glm::min(d,u+halfChord);
            if(a>=stop)continue;
            V point=z+b*mix(a,stop,.44f);
            V wind=V(w.seed,.93f*w.seed-.42f*drift,.13f*w.seed)+point*1.63f;
            float density=fbm(wind,5);
            float strength=w.opacity*ramp(.12f,.81f,density)*(stop-a)/halfChord*l*l;
            V fog=w.c*(.72f+.42f*density);
            c=mix(c,fog,1.f-expf(-strength))+w.c*strength*w.emit;
        }
        return c;
    }
};
