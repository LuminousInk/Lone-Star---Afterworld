#pragma once
// The little binary interchange here is internal to soundstage.mjs. One bottom
// BVH per prop and a second BVH over its placements. All data is local.
#include <algorithm>
#include <array>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <fstream>
#include <string>
#include <vector>
#include <stdexcept>
#include <utility>
#include <omp.h>
#include <embree4/rtcore.h>
#include <glm/glm.hpp>
#include <glm/gtx/component_wise.hpp>
#define STBI_ONLY_PNG
#define STBI_NO_HDR
#define STBI_NO_LINEAR
#define STB_IMAGE_IMPLEMENTATION
#include <stb/stb_image.h>
using namespace glm;
using std::vector;
using std::string;
using std::runtime_error;
using V=vec3;
using U=uint32_t;
const float pi=3.14159265359f;
float sat(float t){return glm::clamp(t,0.f,1.f);}
float ease(float t){return t*t*(3-2*t);}
float ramp(float a,float b,float t){return ease(sat((t-a)/(b-a)));}
float sq(float t){return t*t;}
float vlen(V v){return dot(v,v);}
float lum(V c){return dot(c,V(.245,.663,.092));}
V normal(V v){return v*inversesqrt(glm::max(1.e-19f,dot(v,v)));}
U hash32(U v){
    v=(v^61u)^(v>>16u);v*=9u;v^=v>>4u;v*=0x27d4eb2du;
    return v^(v>>15u);
}
float rnd(U v){return (hash32(v)>>8)*(1.f/16777216.f);}
struct RNG {
    U state;
    float next(){
        state=state*747796405u+2891336453u;
        const U v=((state>>((state>>28u)+4u))^state)*277803737u;
        return ((v>>22u)^v)*(1.f/4294967296.f);
    }
    vec2 disc(){
        const float r=sqrtf(next()),a=next()*pi*2;
        return vec2(cosf(a)*r,sinf(a)*r);
    }
};
constexpr int N=128;
float lattice[N*N*N];
float noise(V a){
    const ivec3 i=floor(a);
    const int x=i.x&(N-1),y=i.y&(N-1),z=i.z&(N-1);
    const int x1=(x+1)&(N-1),y1=(y+1)&(N-1),z1=(z+1)&(N-1);
    V p=a-V(i);p=p*p*(3.f-2.f*p);
    auto s=[&](int j,int k){
        const float* l=lattice+N*(j+k*N);
        return mix(l[x],l[x1],p.x);
    };
    return mix(mix(s(y,z),s(y1,z),p.y),mix(s(y,z1),s(y1,z1),p.y),p.z);
}
float fbm(V p,int n=5){
    float t=.5f,g=0;
    for(int i=0;i<n;++i){
        g+=t*noise(p);
        p=V(.8f*p.x-.6f*p.z,.6f*p.x+.8f*p.z,-p.y)*2.062f+V(8.14,2.83,19.372);
        t*=.52f;
    }
    return g;
}
struct Vertex { V p,n,color; vec4 finish; vec2 uv; float kind,texture,size; };
struct Light { V p,flux; float range,radius,shadow,flare; };
struct Cloud { V p,r,c; float opacity,seed,emit; };
struct Rig {
    V sun,power,sky,horizon,fill,bounce,rim,back,air;
    float fog,dust,disc,weather,seed,stars,ao,blue;
};
struct Camera{
    V eye,aim;
    float angle,roll,focus,aperture,exposure,bloom,flare,grit,contrast,temperature,time;
};
static_assert(sizeof(Vertex)==18*4&&sizeof(Rig)==35*4&&sizeof(Camera)==17*4);
struct Frame {
    Camera lens;
    vector<mat4> transforms;
    vector<mat4> bones;
    vector<Light> lamps;
    vector<Cloud> mist;
};
struct Negative{
    int w,h;
    vector<V> pixels;
    Negative(int w=0,int h=0):w(w),h(h),pixels(w*h){}
    V& get(int x,int y){return pixels[glm::clamp(x,0,w-1)+w*glm::clamp(y,0,h-1)];}
    V sample(float x,float y) const {
        x=glm::clamp(x,0.f,w-1.001f);y=glm::clamp(y,0.f,h-1.001f);
        int i=x,j=y;float a=x-i,b=y-j;
        const auto p=pixels.data()+w*j+i;
        return mix(mix(p[0],p[1],a),mix(p[w],p[w+1],a),b);
    }
    V image(vec2 uv) const {return sample(uv.x*(w-1),(1-uv.y)*(h-1));}
};
struct Texture{
    vector<Negative> levels;
    void load(const string& path){
        int w,h,k;
        auto p=stbi_load(path.c_str(),&w,&h,&k,3);
        if(!p||w<2||h<2)throw runtime_error("Unreadable PNG "+path);
        Negative c(w,h);
        float lut[256];for(int i=0;i<256;i++)lut[i]=i<=10?i/3294.6f:powf((i/255.f+.055f)/1.055f,2.4f);
        for(int i=0;i<w*h;i++)c.pixels[i]=V(lut[p[3*i]],lut[p[3*i+1]],lut[p[3*i+2]]);
        stbi_image_free(p);
        levels.emplace_back(std::move(c));
        while(w>=6&&h>=6){
            w/=2;h/=2;Negative u(w,h);
            for(int j=0;j<h;j++)for(int i=0;i<w;i++)u.pixels[j*w+i]=levels.back().sample(i*2+.5f,j*2+.5f);
            levels.emplace_back(std::move(u));
        }
    }
    V sample(vec2 uv,float scale) const {
        auto level=glm::clamp(log2f(glm::max(scale*levels.front().w,.01f)),0.f,float(levels.size()-1));
        int k=level;
        if(k+1==int(levels.size()))return levels[k].image(uv);
        return mix(levels[k].image(uv),levels[k+1].image(uv),level-k);
    }
};
struct Model{
    RTCScene scene;
    vector<Vertex> mesh;
    vector<uvec3> indices;
    vector<std::array<uint16_t,4>> joints;
    vector<vec4> weights;
    vector<V> position,normal;
    size_t offset=0,count=0;
    void pose(const vector<mat4>& bones){
        if(!count)return;
        const auto* rig=bones.data()+offset;
        #pragma omp parallel for if(mesh.size()>2048)
        for(int i=0;i<int(mesh.size());i++){
            mat4 p(0);
            for(int k=0;k<4;k++)if(weights[i][k]!=0)p+=rig[joints[i][k]]*weights[i][k];
            mesh[i].p=V(p*vec4(position[i],1));
            mesh[i].n=mat3(p)*normal[i];
        }
        auto geometry=rtcGetGeometry(scene,0);
        rtcUpdateGeometryBuffer(geometry,RTC_BUFFER_TYPE_VERTEX,0);
        rtcCommitGeometry(geometry);
        rtcCommitScene(scene);
    }
};
struct Place{
    U index;
    RTCGeometry object;
    mat3 normals;
    float scale;
};
struct CameraBasis{
    V front,right,up;
    float f,range;
    void set(Camera c){
        front=normalize(c.aim-c.eye);
        const V r=normalize(cross(front,V(0,1,0)));
        right=cosf(c.roll)*r+sinf(c.roll)*cross(r,front);
        up=cross(right,front);
        f=.5f/tanf(c.angle*pi/360);
        range=c.focus>0?c.focus:length(c.aim-c.eye);
    }
};
struct Reader{
    std::ifstream in;
    Reader(string path):in(path,std::ios::binary){
        if(!in)throw runtime_error("Missing file "+path);
        in.exceptions(std::ios::badbit|std::ios::failbit);
    }
    template <typename T>void read(T* out,size_t count=1){if(count)in.read((char*)out,count*sizeof(T));}
    U integer(){U v;read(&v);return v;}
    template <typename T>void list(vector<T>& out){out.resize(integer());read(out.data(),out.size());}
    string name(){string s(integer(),' ');read(s.data(),s.size());return s;}
};
struct Set {
    RTCDevice device;
    RTCScene scene;
    Rig rig;
    CameraBasis frame;
    vector<Model> models;
    vector<Place> places;
    vector<Texture> textures;
    vector<Frame> reel;
    const Frame* today;
    float footprint;
    Set(const string& name){
        string workers="threads="+std::to_string(omp_get_max_threads());
        device=rtcNewDevice(workers.c_str());
        if(!device)throw runtime_error("Embree device unavailable");
        rtcSetDeviceErrorFunction(device,[](void*,RTCError, const char* msg){
            fprintf(stderr,"Embree error %s\n",msg);std::abort();
        },nullptr);
        Reader r(name);
        U magic=r.integer();
        if(magic!=0x31535854&&magic!=0x32535854)throw runtime_error("Wrong scene version");
        U bones=0;
        models.resize(r.integer());places.resize(r.integer());reel.resize(r.integer());
        textures.resize(1+r.integer());
        for(U i=1;i<textures.size();i++)textures[i].load(r.name());
        r.read(&rig);
        rig.sun=normal(rig.sun);rig.rim=normal(rig.rim);
        for(int i=0;i<N*N*N;i++)lattice[i]=rnd(U(rig.seed)+i);
        for(auto& m:models){
            m.mesh.resize(r.integer());m.indices.resize(r.integer());
            r.read(m.mesh.data(),m.mesh.size());r.read(m.indices.data(),m.indices.size());
            if(magic==0x32535854)m.count=r.integer();
            m.offset=bones;bones+=m.count;
            m.scene=rtcNewScene(device);
            if(m.count){
                const auto n=m.mesh.size();
                m.joints.resize(n);m.weights.resize(n);
                r.read(m.joints.data(),n);r.read(m.weights.data(),n);
                m.position.reserve(n);m.normal.reserve(n);
                for(auto& p:m.mesh){m.position.push_back(p.p);m.normal.push_back(p.n);}
                rtcSetSceneBuildQuality(m.scene,RTC_BUILD_QUALITY_LOW);
                rtcSetSceneFlags(m.scene,RTC_SCENE_FLAG_DYNAMIC);
            }
            RTCGeometry triangles=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
            if(m.count)rtcSetGeometryBuildQuality(triangles,RTC_BUILD_QUALITY_REFIT);
            rtcSetSharedGeometryBuffer(triangles,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,m.mesh.data(),0,sizeof(Vertex),m.mesh.size());
            rtcSetSharedGeometryBuffer(triangles,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,m.indices.data(),0,sizeof(uvec3),m.indices.size());
            rtcCommitGeometry(triangles);rtcAttachGeometry(m.scene,triangles);
            rtcReleaseGeometry(triangles);rtcCommitScene(m.scene);
        }
        scene=rtcNewScene(device);
        rtcSetSceneBuildQuality(scene,RTC_BUILD_QUALITY_LOW);
        rtcSetSceneFlags(scene,RTC_SCENE_FLAG_DYNAMIC|RTC_SCENE_FLAG_ROBUST);
        U index=0;
        for(auto& p:places){
            p.index=r.integer();p.object=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_INSTANCE);
            rtcSetGeometryInstancedScene(p.object,models.at(p.index).scene);
            rtcAttachGeometryByID(scene,p.object,index++);
        }
        for(auto& frame:reel){
            r.read(&frame.lens);frame.transforms.resize(places.size());
            r.read(frame.transforms.data(),places.size());
            frame.bones.resize(bones);r.read(frame.bones.data(),bones);
            r.list(frame.lamps);r.list(frame.mist);
        }
    }
    void go(int idx,int width){
        today=&reel.at(idx);frame.set(today->lens);
        footprint=1.f/(width*frame.f);
        for(auto& model:models)model.pose(today->bones);
        for(size_t i=0;i<places.size();i++){
            Place& p=places[i];auto& mat=today->transforms[i];
            p.normals=transpose(inverse(mat3(mat)));
            p.scale=length(V(mat[0]));
            rtcSetGeometryTransform(p.object,0,RTC_FORMAT_FLOAT4X4_COLUMN_MAJOR,&mat[0][0]);
            rtcCommitGeometry(p.object);
        }
        rtcCommitScene(scene);
    }
    ~Set(){
        rtcReleaseScene(scene);for(auto& p:places)rtcReleaseGeometry(p.object);
        for(auto& m:models)rtcReleaseScene(m.scene);rtcReleaseDevice(device);
    }
    bool hit(V p,V d,RTCRayHit& h,float far=10000.f,float near=.0003f) const {
        h.ray=RTCRay{p.x,p.y,p.z,near,d.x,d.y,d.z,0.f,far,~0u,0,0};
        h.hit.geomID=RTC_INVALID_GEOMETRY_ID;
        rtcIntersect1(scene,&h);
        return h.hit.geomID!=RTC_INVALID_GEOMETRY_ID;
    }
    bool blocked(V p,V d,float t)const{
        RTCRay r{p.x,p.y,p.z,.0002f,d.x,d.y,d.z,0.f,t,~0u,0,0};
        rtcOccluded1(scene,&r);
        return r.tfar<0;
    }
};
