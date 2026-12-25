// Resonances in the brass, bakelite and sheet steel of the desk. Each gesture
// has small changes in pitch, contact pressure and rebound. No game RNG here.
import {layer} from './layers.mjs';
import {zzfxSamples} from '../../vendor/zzfx.mjs';

export const rate=44100;
const at=t=>Math.round(rate*t);
const turn=2*Math.PI/rate;
export function noiseSource(seed=7257){
  let x=seed|0||1;
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/2147483648-1};
}

export const durations={
  key:.129,click:.092,latch:.204,pin:.088,stop:.169,relay:.246,
  select:.247,caps:.51,alarm:1.39,chime:1.14,march:.83,
  scanner:.84,stamp:.41,ratchet:.15,tune:.48,static:.26,
  engine:2.05,arrival:.67,hammer:.7,battle:1.61,victory:2.45,loss:2.06
};
const casework=[[139,.25,.028],[296,.35,.019],[615,.20,.016],[1009,.17,.011],[2479,.14,.008]];
const metal=[[411,.11,.036],[814,.28,.042],[1510,.13,.020],[2743,.22,.023],[3711,.11,.018]];
const wire=[[730,.18,.021],[1350,.15,.023],[2213,.21,.036],[3680,.15,.039],[5621,.12,.011]];
const brass=[[931,.22,.092],[1501,.31,.073],[3110,.18,.066],[5061,.12,.041],[5881,.09,.029]];

export function effect(name,take=0){
  name=Object.hasOwn(durations,name)?name:'click';
  const y=new Float32Array(at(durations[name]));
  const random=noiseSource(Math.imul(take+17,153911));
  const record=(key,start,amp,pitch=1,cut=1)=>layer(y,rate,key,start,amp*pressure,pitch*tune,cut);
  const pressure=1+.055*random(),tune=1+.026*random();

  // Parallel damped modes, each excited by the same impact. Use a short
  // frequency sweep for leather, sheet steel flex, or the body of an engine.
  function mode(start,hz,amp,tau,slide=0,rise=.00036,phase=0){
    const first=at(start),end=Math.min(y.length,first+at(7*tau));
    const decay=Math.exp(-1/(rate*tau)),glide=Math.exp(-1/(rate*.028));
    const attack=1/(rate*rise);
    let volume=amp,open=0;
    for(let i=first;i<end;i++){
      open=Math.min(1,open+attack);
      phase+=turn*(hz+slide);
      y[i]+=Math.sin(phase)*volume*open;
      volume*=decay;slide*=glide;
    }
  }
  function grain(start,amp,tau,low,high,rise=.0004){
    const first=at(start),end=Math.min(y.length,first+at(7*tau));
    const decay=Math.exp(-1/(rate*tau)),lo=1-Math.exp(-turn*low),hi=1-Math.exp(-turn*high);
    let bass=0,treble=0,envelope=0;
    for(let i=first;i<end;i++){
      envelope=Math.min(1,envelope+1/(rate*rise));
      const v=random();
      bass+=lo*(v-bass);treble+=hi*(v-treble);
      y[i]+=(treble-bass)*amp*envelope;
      amp*=decay;
    }
  }
  function strike(start,body,weight=1,pitch=1){
    const span=weight*pressure;
    grain(start,.45*span,.0025,280,10500);
    grain(start,.31*span,.011,220,1310);
    for(const [hz,amp,tau] of body)mode(start,hz*pitch*tune,span*amp,tau,hz*.016, .00023, random()*.6);
  }
  function keys(amp,pitch,delay){
    amp*=.35;
    strike(0,casework,amp,pitch);
    strike(.004,metal,.33*amp,pitch);
    strike(delay,wire,.31*amp,1.1*pitch);
    strike(delay+.006,casework,.34*amp,1.14*pitch);
  }
  function solenoid(t,a=1){
    a*=.51;
    grain(t,.64*a,.019,38,570);
    mode(t,91,.32*a,.055,85,.0014);
    strike(t+.004,casework,.64*a,.67);
    strike(t+.0165,metal,.35*a,.61);
  }
  // Preserve the little oscillator inside the receiver for electrical tones.
  function tube(t,params,amp=1){
    const data=zzfxSamples(...params);
    const start=at(t);
    for(let j=0;j<data.length&&j+start<y.length;j++)y[start+j]+=data[j]*amp;
  }
  function bells(t,hz,amp,ring=.27){
    for(const [k,g] of [[1,1],[2.007,.17],[3.82,.072],[4.015,.05]])
      mode(t,hz*k,amp*g,ring/(1+.17*k),0,.007);
  }
  switch(name){
    case 'key': record('switch',0,.44,.90,.83);record('thud',.008,.19,1.48,.46);keys(.38,.93,.024);break;
    case 'click': record('key',0,.45,1.23);keys(.25,1.38,.019);break;
    case 'stop': record('door',.004,.56,1.28);solenoid(0,.79);strike(.069,wire,.134,.77);break;
    case 'pin':
      record('key',0,.49,1.53);strike(0,wire,.052,1.09);strike(.004,casework,.155,1.58);
      strike(.013,metal,.081,1.9);break;
    case 'ratchet':
      record('slider',0,.25,1.33);record('key',.058,.46,.96);
      grain(0,.21,.027,210,3470);strike(.006,metal,.18,.66);
      strike(.028,wire,.09);strike(.059,casework,.35,.79);break;
    case 'latch':
      grain(0,.2,.032,92,2610);
      record('pawl',0,.255,1.18);record('latch',.027,.58,1.21,.67);
      strike(0,metal,.115,.71);strike(.012,wire,.093,.88);
      solenoid(.042,.75);strike(.09,casework,.157,.74);break;
    case 'relay':
      mode(0,60,.066,.075,0,.009);mode(.002,120,.072,.08,4,.01);
      record('slam',.086,.48,.8,.47);strike(.04,wire,.072,.78);solenoid(.093,.57);
      tube(.141,[.108,0,601,.003,.006,.07,0,1,-.09]);break;
    case 'select':
      record('switch',0,.41,1.04);keys(.31,.95,.035);tube(.039,[.138,0,627,.007,.017,.103,0,1,0,0,213,.023]);
      break;
    case 'caps':
      record('coin',.002,.266,.91,.74);record('ring',.059,.25,1.16);
      for(const [t,a,p] of [[.001,.45,1.04],[.039,.18,1.009],[.127,.29,1.33],[.19,.18,.96],[.224,.12,1.07]]){
        strike(t,brass,a*.33,p);strike(t+.004,casework,a*.34);
      }break;
    case 'alarm':
      record('lock',0,.417,.79,.57);solenoid(0,.8);grain(.18,.34,.24,58,581,.09);
      mode(.04,67,.21,.52,14,.042);mode(.14,98,.10,.52,-25,.06);
      for(const t of [.11,.46]){
        tube(t,[.31,0,393,.016,.115,.131,1,1.4,-.04,0,0,0,0,.005,0,0,.05]);
        mode(t,388,.054,.103,0,.025);
      }break;
    case 'chime':
      record('ring',0,.29,.78,.61);strike(.005,brass,.12,.94);
      bells(.021,493.88,.119,.27);bells(.147,739.99,.106,.36);
      bells(.154,986.42,.049,.32);break;
    case 'march':
      for(let i=0;i<3;i++){
        const t=.273*i,a=.82-.173*i;
        record(i===1?'left':'right',t,.75*a,.78,.9);
        record('gravel',t+.008,.43*a,i===1?1.16:.89,.57);
        record('armor',t+.048,.37*a,1+i*.06,.77);
        grain(t,.47*a,.055,86,941,.006);
        mode(t,89+8*i,.185*a,.048,49,.005);
        for(let k=0;k<19;k++)grain(t+.003+k*.005,.075*a,.0016,537,8100);
        grain(t+.09,.117*a,.047,601,4191,.016);strike(t+.052,wire,.103*a,.68);
      }break;
    case 'stamp':
      record('paper',.002,.28,1.11);record('thud',.073,.49,.84);
      grain(0,.17,.063,253,3780,.022);solenoid(.068,.79);
      strike(.149,casework,.26,1.11);grain(.221,.18,.07,700,4700,.022);
      break;
    case 'scanner':
      record('switch',0,.4,.84);grain(0,.15,.06,290,7400);strike(0,casework,.32,.6);
      for(let i=0;i<4;i++)tube(.06+.06*i,[.149,0,660+245*i,.003,.007,.065,0,1,0,0,0,0,0,0,0,0,.022]);
      bells(.26,659.25,.083,.18);break;
    case 'tune':
    case 'static':{
      const d=name==='tune'?.232:.108;
      grain(.003,.17,d*.41,186,6530,.024);
      grain(d*.6,.177,d*.37,610,5340,.028);
      mode(d*.24,680,.017,d*.24,1340,.03);
      mode(d*.47,1209,.012,d*.25,-568,.032);
      for(let i=0;i<17;i++)grain(.007+Math.abs(random())*d,.145,.0013,146,6490);
      strike(d*1.1,casework,.302,.9);break;
    }
    case 'engine':
      record('starter',0,.33,.86,.48);record('lock',.067,.24,.79);
      record('motor',.63,.101,.83,.58);record('motor',1.412,.076,1.06,.48);
      solenoid(.02,.73);
      for(let i=0,t=.088;t<1.91;i++){
        const a=Math.min(1,(1.92-t)*1.39)*(.54+.13*random());
        const speed=Math.min(1,t*.81),cycle=.046-speed*.033;
        mode(t,39+33*speed,.13*a,.048,11,.004);
        mode(t,81+47*speed,.064*a,.018,36,.003);
        grain(t,.53*a,.033,86,347,.005);
        if(i%6===0)strike(t,casework,.11*a,.57);
        t+=cycle*(1+random()*.05);
      }
      grain(.11,.371,.64,140,878,.175);break;
    case 'hammer':
      for(const t of [0,.21]){
        record('hammer',t,.54,t?.78:.88);record('chain',t+.038,.283,1.22,.74);
        strike(t,metal,.17,.79);strike(t+.008,brass,.079,.467);
        mode(t+.004,112,.19,.042,65);
        mode(t,2115,.03,.18,0,.002);
      }break;
    case 'arrival':
      strike(0,casework,.31,.92);grain(.003,.26,.047,380,3800);
      tube(.061,[.18,0,784,.004,.018,.081,0,1,0,0,-197,.038]);
      bells(.14,587.33,.045,.24);break;
    case 'battle':
      for(const [t,a] of [[.004,.48],[.12,.31],[.252,.34],[.53,.66],[.82,.19]]){
        record('rifle',t,.95*a,.57+random()*.15,.73);
        if(t===.53)record('slam',t,.66,.47,.31);
        grain(t,.67*a,.021,581,6530);grain(t,1.53*a,.14,79,1070);
        mode(t,59,a*.33,.12,124,.005);
        grain(t+.094,.97*a,.23,69,510,.049);
        if(t===.53)mode(t,41,.18,.343,69,.018);
      }break;
    case 'victory':
    case 'loss':{
      const win=name==='victory';
      mode(.034,win?73.42:69.30,.169,.89,4,.12);
      strike(0,metal,.18,.34);
      (win?[293.66,440,587.33,739.99,880]:[369.99,293.66,277.18]).forEach((hz,i)=>{
        bells(.08+.18*i,hz,.10,win?.545:.68);
        mode(.11+.18*i,hz*.5,.053,.43,0,.072);
      });break;
    }
  }
  const fade=at(Math.min(.045,durations[name]*.16));
  for(let i=0;i<y.length;i++){
    const v=y[i]*Math.min(1,(y.length-1-i)/fade);
    y[i]=v/(1+.796*Math.abs(v));
  }
  return y;
}
