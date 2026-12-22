// Bake a periodic volume of blowing dust into a single optical lookup.
// Build with c++ -std=c++17 -O3 -ffp-contract=off scripts/prepare-silt.cpp -o /tmp/silt
// /tmp/silt | magick ppm:- -quality 93 vendor/terrain/silt.webp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>
using Grid=std::vector<float>;
constexpr int N=768,H=96;
float clamp(float x){return std::clamp(x,0.f,1.f);}
float ramp(float x){x=clamp(x);return x*x*(3.f-2.f*x);}
float mix(float a,float b,float u){return a+(b-a)*u;}
uint32_t state=13274839u;
float randomValue(){
  state=state*1664525u+1013904223u;
  return float(state>>8)/16777216.f-.5f;
}
// Both horizontal axes wrap and tile. The vertical axis is free to
// change frequency without introducing a seam across the atmosphere.
struct Lattice{
  int count,mask;
  Grid q;
  Lattice(int n):count(n),mask(n-1),q(n*n*n){
    for(auto& x:q)x=randomValue();
  }
  float at(float u,float v,float w) const {
    const float a=u*count+count,b=v*count+count,c=w*count+count;
    const int i=int(a),j=int(b),k=int(c);
    const float dx=ramp(a-i),dy=ramp(b-j),dz=ramp(c-k);
    const int x0=i&mask,x1=(i+1)&mask,y0=(j&mask)*count,y1=((j+1)&mask)*count;
    auto layer=[&](int z){
      const float* p=q.data()+(z&mask)*count*count;
      return mix(mix(p[y0+x0],p[y0+x1],dx),mix(p[y1+x0],p[y1+x1],dx),dy);
    };
    return mix(layer(k),layer(k+1),dz);
  }
};
int main(){
  const Lattice base(4),banks(8),wisps(16),billow(32),flake(64),powder(128);
  Grid sun(N*N,1),light(N*N),height(N*N),next(N*N),clear(N*N,1);
  for(int k=H-1;k>=0;k--){
    const float h=(k+.5f)/H;
    const float z=.19f*h+.021f;
    const float edge=ramp((1.f-h)*4.f)*ramp(h*9.f);
    for(int j=0;j<N;j++)for(int i=0;i<N;i++){
      // Advect the upper layers east before sampling the smaller eddies.
      const int p=i+j*N;
      const float u=float(i)/N+.037f*h*h,v=float(j)/N-.011f*h;
      const float coarse=base.at(u,v,z*.65f),medium=banks.at(u,v,z);
      const float x=u+.036f*medium, y=v+.037f*coarse;
      float n=.83f*coarse+.514f*medium+.32f*wisps.at(x,y,z);
      const float curl=billow.at(x,y,z);
      n+=.176f*curl+.111f*flake.at(x,y,z)+.069f*powder.at(x,y,z);
      n+=.042f*powder.at(2*x,2*y,2*z)+.023f*powder.at(4*x,4*y,4*z);
      // Erode wisps aloft, where less coarse material is suspended.
      const float density=edge*ramp(.617f+1.91f*n-.95f*h);
      const float t=std::exp(-.103f*density),alpha=clear[p]*(1-t);
      const float upwind=sun[(i+N-2)%N+N*((j+N-1)%N)];
      next[p]=upwind*std::exp(-.188f*density);
      light[p]+=alpha*(.78f*upwind+.22f*std::sqrt(clear[p]));
      height[p]+=alpha*h;
      clear[p]*=t;
    }
    sun.swap(next);
  }
  std::printf("P6\n%d %d\n255\n",N,N);
  auto write=[](float x){std::putchar(int(clamp(x)*255.f+.5f));};
  for(int p=0;p<N*N;p++){
    // Premultiply the direct term so thin, backlit filaments retain shape.
    write(light[p]+clear[p]*.18f);
    write(1.f-clear[p]);
    write(height[p]*1.24f);
  }
}
