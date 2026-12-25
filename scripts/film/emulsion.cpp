// First Light, offline, linear-light renderer. Output is interleaved RGB24.
// tx [scene.tx] [width height] [first last] [samples] [ao] [cloud quality]
#include "patina.hpp"

struct Optics {
    Set& s;
    Weather sky;
    int w,h,samples,probes;
    Negative data,working;
    vector<float> depth,occlusion;
    vector<vec2> taps;
    vector<unsigned char> out;
    Optics(Set& scene,int w,int h,int samples,int rays,int dome):s(scene),sky(scene.rig,dome),
        w(w),h(h),samples(samples),probes(rays),data(w,h),working(w,h),
        depth(w*h),occlusion(w*h),out(w*h*3){
        for(int i=0;i<46;i++){
            float theta=2.399963f*i;
            taps.push_back(sqrtf((i+.5f)/46)*vec2(cosf(theta),sinf(theta)));
        }
    }
    void light(int index){
        s.go(index,w);
        const auto& b=s.frame;
        const auto& c=s.today->lens;
        Lighting paint(s,sky,probes);
        #pragma omp parallel for schedule(dynamic,2)
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            int id=j*w+i;
            RNG rng{hash32(id)};
            V color(0);float ao=0,range=0;
            for(int k=0;k<samples;k++){
                vec2 q(.5f);
                if(samples>1){
                    q=vec2(fract(.5f+.75487766f*k),fract(.5f+.56984029f*k));
                    if(samples==2)q=k?vec2(.75,.29):vec2(.25,.71);
                    if(samples==4)q=vec2(.125f+.25f*((k*3+1)%4),.125f+.25f*((k*2+k/2)%4));
                    if(samples>=5)q=fract(q+vec2(rnd(id+51),rnd(id+91)));
                }
                V ray=normal(b.front*b.f+b.right*((i+q.x)/w-.5f)+b.up*((.5f*h-j-q.y)/w));
                auto value=paint.cast(c.eye,ray,rng);
                range+=value.d;
                color+=min(value.emulsion,V(75));
                ao+=value.occlusion;
            }
            data.pixels[id]=color/float(samples);
            occlusion[id]=ao/samples;depth[id]=range/samples;
        }
    }
    void develop(){
        const auto& b=s.frame;
        const auto& c=s.today->lens;
        vector<float> size(w*h);
        // Denoise only occlusion. Preserve the very fine lettering, pitting
        // and wear on the illuminated layer.
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            int id=j*w+i;
            float d=depth[id];
            float scale=1.f/(.00035f+d*glm::max(.0027f,s.footprint*4.f));
            float base=occlusion[id],weight=2.0f,total=2.0f*base;
            if(probes&&d<5000.f&&i>=3&&i<w-3&&j>=3&&j<h-3){
                for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){
                    int k=id+x+y*w;
                    float f=1.f/(1.f+sq(scale*(depth[k]-d))+.26f*float(x*x+y*y)+7.f*sq(base-occlusion[k]));
                    weight+=f;total+=f*occlusion[k];
                }
            }
            working.pixels[id]=data.pixels[id]*(total/weight);
            float blur=w*c.aperture*b.f*(1.f/b.range-1.f/glm::max(.005f,d));
            size[id]=glm::clamp(blur,-.037f*w,.03f*w);
        }
        if(c.aperture<=0){data.pixels.swap(working.pixels);return;}
        #pragma omp parallel for schedule(dynamic,4)
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            int id=j*w+i;
            float r=abs(size[id]);
            V color=working.pixels[id];float count=1.f;
            if(r>.54f){
                const float focus=depth[id];
                // A distant layer cannot pull a sharp silhouette into the
                // background. Nearer layers may spread into distant ones.
                int stride=r>3.1f?1:r>1.65f?2:4;
                for(int u=0;u<int(taps.size());u+=stride){
                    auto tap=taps[u]*r;
                    float x=i+tap.x,y=j+tap.y;
                    int k=glm::clamp(int(y+.5f),0,h-1)*w+glm::clamp(int(x+.5f),0,w-1);
                    float f=sat((abs(size[k])+.6f)/(r+.05f));
                    if(depth[k]<focus*.88f&&size[k]>size[id]*.78f-1)f*=.03f;
                    if(depth[k]<focus*.82f&&size[id]>0)f*=.05f;
                    color+=working.sample(x,y)*f;count+=f;
                }
            }
            data.pixels[id]=color/count;
        }
    }
    // Bloom, internal reflections and anamorphic streaks arise from lights
    // that are visible to the camera. Keep occluded light sources dark.
    void halation(){
        const auto& c=s.today->lens;
        const auto& b=s.frame;
        struct Ghost { vec2 screen; V source; float energy; };
        vector<Ghost> lights;
        auto add=[&](V dir,V rgb,float energy){
            float z=dot(b.front,dir);
            if(z<.05f)return;
            auto q=vec2(dot(b.right,dir),-dot(b.up,dir))*b.f/z;
            if(abs(q.x)<.7f&&abs(q.y)<.62f*float(h)/w)lights.push_back({q,rgb,energy});
        };
        if(s.rig.disc>0&&vlen(s.rig.power)>0&&!s.blocked(c.eye,s.rig.sun,4500.f)){
            add(s.rig.sun,s.rig.power*.42f,.77f);
        }
        for(auto& k:s.today->lamps)if(k.flare>0){
            V a=k.p-c.eye;
            if(!s.blocked(c.eye,normal(a),length(a)-k.radius))
                add(normal(a),k.flux/(.001f+compMax(k.flux)),k.flare);
        }
        vector<Negative> mips;
        mips.emplace_back(w/2,h/2);
        auto& pre=mips.front();
        #pragma omp parallel for
        for(int y=0;y<h/2;y++)for(int x=0;x<w/2;x++){
            V a=data.sample(2*x+.5f,2*y+.5f);
            pre.pixels[y*(w/2)+x]=min(a,V(9))*ramp(.25,1.38,lum(a)*c.exposure);
        }
        while(mips.back().h>=10){
            const auto& p=mips.back();Negative next(p.w/2,p.h/2);
            for(int y=0;y<next.h;y++)for(int x=0;x<next.w;x++){
                V sum(0);
                for(int m=-1;m<=1;m++)for(int n=-1;n<=1;n++){
                    float weight=(m?.25f:.5f)*(n?.25f:.5f);
                    sum+=weight*p.sample(x*2+.5f+m*1.36f,y*2+.5f+n*1.36f);
                }
                next.pixels[y*next.w+x]=sum;
            }
            mips.emplace_back(std::move(next));
        }
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            vec2 uv((i+.5f)/w,(j+.5f)/h);
            vec2 q=(uv-.5f)*vec2(1,h/float(w));
            V glare(0),bleed(0);
            for(auto& layer:mips)bleed+=layer.sample(uv.x*layer.w-.5f,uv.y*layer.h-.5f);
            for(auto& src:lights){
                vec2 delta=q-src.screen;
                float d=dot(delta,delta);
                float smear=expf(-70.f*abs(delta.y)-4.6f*abs(delta.x));
                float line=expf(-810.f*abs(delta.y)-7.7f*abs(delta.x));
                float point=.49f/(1.f+d*2216.f);
                V streak=V(.073,.103,.139)*line+V(.032,.040,.059)*smear;
                glare+=src.energy*(streak+src.source*(point+.055f/(1+d*58.f)));
                vec2 ghost=q+.7f*src.screen;
                float halo=sq(dot(ghost,ghost)-.0144f);
                glare+=V(.035,.045,.036)*(src.energy/(1.f+halo*12000.f));
            }
            working.pixels[j*w+i]=data.pixels[j*w+i]+bleed*V(1.1,.94,.85)*(c.bloom/mips.size())+glare*c.flare;
        }
    }
    void print(int index){
        const auto& c=s.today->lens;
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            const int p=j*w+i;
            V a=working.pixels[p];
            float x=(i+.5f)/w-.5f,y=(j+.5f)/h-.5f;
            float vignette=1.f-.92f*sq(x*x*2.44f+y*y*1.46f);
            a*=c.exposure*glm::max(vignette,.26f);
            a*=V(1+c.temperature,.997f,1-c.temperature);
            // Soft highlight shoulder with a slightly blue black point.
            float value=lum(a);
            a=mix(a,V(value),.24f*ramp(1.9,10,value));
            a=max(V(0),a);
            a=a*(2.24f*a+.046f)/(a*(2.21f*a+.74f)+.156f);
            a=clamp(a,V(0),V(1));
            a=sqrt(a)*.82f+.18f*sqrt(sqrt(a));
            a=mix(V(lum(a)),a,1.067f);
            a+=V(.005,.010,.015)*(1.f-lum(a));
            a=(a-.365f)*c.contrast+.365f;
            float dust=(rnd(p+index*596393)+rnd(p+index*4919059+93537)-1.f)*c.grit;
            for(int k=0;k<3;k++)out[p*3+k]=uint8_t(sat(a[k]+dust)*255.f+.5f);
        }
        if(fwrite(out.data(),1,out.size(),stdout)!=out.size())throw runtime_error("Output pipe closed");
    }
    void expose(int frame){
        double t=omp_get_wtime();light(frame);double mid=omp_get_wtime();
        develop();halation();print(frame);
        fprintf(stderr,"Frame %04d   %.3f trace   %.3f finish\n",frame,mid-t,omp_get_wtime()-mid);
    }
};
int main(int argc,char** argv){
    try {
        if(argc<4)throw runtime_error("tx film.tx width height [first last samples rays dome stride]");
        auto arg=[&](int i,int value){return i<argc?atoi(argv[i]):value;};
        int w=arg(2,0),h=arg(3,0);
        if(w<32||h<32||w%2||h%2)throw runtime_error("Expected even width and height");
        double t=omp_get_wtime();Set s(argv[1]);
        Optics lens(s,w,h,arg(6,2),arg(7,3),arg(8,256));
        fprintf(stderr,"Prepared %ld assets, %ld placements in %.2f s\n",s.models.size(),s.places.size(),omp_get_wtime()-t);
        for(int i=arg(4,0);i<=arg(5,int(s.reel.size())-1);i+=arg(9,1))lens.expose(i);
    }catch(const std::exception& e){fprintf(stderr,"Film error. %s\n",e.what());return 1;}
}
