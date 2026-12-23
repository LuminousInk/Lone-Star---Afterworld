// Offline cyclorama for the Texas prologue. Compile with C++17 and
// -fopenmp. The output is an RGB PPM, already in display space.
// Density, optical depth and a low sun are evaluated through a cloud bank.
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <vector>
#include <cstdint>
#include <cstdlib>
using namespace std;
struct V{
    float x,y,z;
    V operator+(V a) const {return {x+a.x,y+a.y,z+a.z};}
    V operator-(V a) const {return {x-a.x,y-a.y,z-a.z};}
    V operator*(float a) const {return {x*a,y*a,z*a};}
    V operator*(V a) const {return {x*a.x,y*a.y,z*a.z};}
    float dot(V a) const {return x*a.x+y*a.y+z*a.z;}
    float length() const{return sqrtf(dot(*this));}
    V unit() const{return *this*(1/length());}
};
float sat(float x){return max(0.f,min(1.f,x));}
float curve(float x){return x*x*(3.f-2.f*x);}
float smooth(float a,float b,float x){return curve(sat((x-a)/(b-a)));}
template<class T> T mix(T a,T b,float t){return a+(b-a)*t;}
uint32_t seq(uint32_t v){
    v=v*747796405u+2891336453u;
    uint32_t r=((v>>((v>>28u)+4u))^v)*277803737u;
    return (r>>22u)^r;
}
float rnd(uint32_t v){return (seq(v)>>8u)*(1.f/16777216.f);}
const int N=128;
float lattice[N*N*N];
float noise(V a){
    float ix=floorf(a.x),iy=floorf(a.y),iz=floorf(a.z);
    float u=curve(a.x-ix),v=curve(a.y-iy),w=curve(a.z-iz);
    auto ring=[](int x){return x&(N-1);};
    int x=ring(int(ix)),x1=ring(x+1),y=ring(int(iy)),y1=ring(y+1),z=ring(int(iz)),z1=ring(z+1);
    auto sx=[&](int j,int k){
        const float* p=lattice+N*(j+k*N);
        return mix(p[x],p[x1],u);
    };
    return mix(mix(sx(y,z),sx(y1,z),v),mix(sx(y,z1),sx(y1,z1),v),w);
}
float fbm(V a,int oct=6){
    float amplitude=.5f,s=0;
    for(int i=0;i<oct;i++){
        s+=amplitude*noise(a);
        a=V{.8f*a.x+.6f*a.y,.6f*a.x-.8f*a.y,-a.z}*2.054f+V{17.2f,33.22f,5.4f};
        amplitude*=.564f;
    }
    return s;
}
const float horizon=.728f,F=1.09f,aspect=1.5f;
const float sunX=.554f,sunY=.37f;
const V sun=V{(sunX-.5f)*aspect,F,horizon-sunY}.unit();
float density(V p,int detail){
    float h=sat((p.z-1.48f)*.67f);
    if(h<=0||h>=1)return 0;
    float height=-.38f*(h-.42f)*(h-.42f)-.52f*(1.f-smooth(0,.23f,h))-.36f*smooth(.76f,1.f,h);
    // Break up the clouds into shreds swept across the skyline, and leave
    // a ragged breach in the denser cloud above the setting sun.
    V a={.749f*p.x+.18f*p.y,1.471f*p.y,1.60f*p.z};
    float breach=expf(-.55f*(p.x-.5f)*(p.x-.5f)-.21f*(p.y-6.7f)*(p.y-6.7f));
    a=a+V{.09f,.21f,.27f}*(noise(a*2.28f)-.5f);
    float d=fbm(a,detail)-.547f+height-.158f*breach+.08f*smooth(.47f,.89f,p.z/p.y);
    return smooth(-.021f,.135f,d)*smooth(29.f,15.f,p.y);
}
V color(float x,float y,float jitter,int steps){
    V rd=V{(x-.5f)*aspect,F,horizon-y}.unit();
    float dx=(x-sunX)*aspect,dy=y-sunY,d=sqrtf(dx*dx+dy*dy);
    float pearly=expf(-4.61f*d*d),core=expf(-16.8f*d*d);
    float elevation=sat(rd.z*1.64f);
    V zenith{.087f,.194f,.252f};
    V hazy{1.047f,.429f,.148f};
    V col=mix(hazy,zenith,smooth(0,.94f,elevation));
    col=col+V{.552f,.206f,.062f}*pearly+V{.23f,.293f,.104f}*core;
    float disc=smooth(.116f,.115f,d);
    col=mix(col,V{1.58f,1.33f,.858f}+V{.17f,.22f,.225f}*smooth(.116f,.008f,d),disc);
    V wisps={(x-.5f)*9.f,y*56.f-x*17.f,3.62f};
    wisps.y+=2.8f*noise(wisps*.18f);
    float veil=smooth(.48f,.78f,fbm(wisps))*.52f*smooth(.78f,.48f,y);
    col=mix(col,mix(V{.21f,.18f,.16f},V{1.f,.477f,.11f},pearly),veil);
    if(rd.z<.035f)return col;
    float t0=1.48f/rd.z,t1=min(29.f,3.0f/rd.z);
    float dt=(t1-t0)/steps;
    V sum={0,0,0};
    float transmission=1;
    for(int i=0;i<steps&&transmission>.004f;++i){
        float t=t0+dt*(i+jitter);
        V p=rd*t;
        float rho=density(p,7);
        if(rho<.004f)continue;
        float shadow=0;
        for(float k : {.042f,.086f,.182f,.375f,.813f,1.85f}){
            shadow+=density(p+sun*k,k>.30f?4:5)*k;
        }
        float h=sat((p.z-1.48f)*.67f);
        float exposed=expf(-shadow*3.3f),silver=expf(-shadow*24.f);
        float scattering=(.283f+.71f*pearly)*(.4f+.6f*h);
        V smoke=mix(V{.028f,.061f,.075f},V{.14f,.268f,.324f},h);
        V scatter=V{1.09f,.28f,.028f}*(exposed*scattering*(.78f+.64f*core))
            +V{.68f,.646f,.426f}*(silver*core);
        float air=1.f-expf(-.020f*max(0.f,t-2.45f)-.011f*powf(max(0.f,t-8.5f),2.f));
        V light=mix(smoke+scatter,hazy*V{1.f,.91f,.83f},air);
        float a=1.f-expf(-rho*dt*9.30f);
        sum=sum+light*(transmission*a);
        transmission*=1.f-a;
    }
    sum=sum+col*transmission;
    sum=sum+V{1,.244f,.034f}*(.223f*core);
    return sum;
}
int main(int argc,char **argv){
    int width=argc>1?atoi(argv[1]):900,height=round(width/aspect),steps=argc>2?atoi(argv[2]):42;
    uint32_t seed=argc>3?atoi(argv[3]):47391;
    for(int i=0;i<N*N*N;i++)lattice[i]=rnd(seed+i);
    vector<unsigned char> im(width*height*3);
    #pragma omp parallel for schedule(dynamic,4)
    for(int j=0;j<height;j++)for(int i=0;i<width;i++){
        float jitter=rnd(j*width+i);
        V c=color((i+.5f)/width,(j+.5f)/height,jitter,steps);
        float grain=(rnd(width*height+j*width+i)-.5f)*.0096f;
        int p=(j*width+i)*3;
        for(float f : {c.x,c.y,c.z})im[p++]=round(255.f*sat(f+grain));
    }
    printf("P6\n%d %d\n255\n",width,height);fwrite(im.data(),1,im.size(),stdout);
}
