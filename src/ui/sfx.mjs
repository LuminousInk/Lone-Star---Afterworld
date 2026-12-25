// Each gesture maps to a physical part of the console. Playback lives outside
// of the UI rebuild cycle so a map tick never interrupts a sound.
export {sound} from '../audio/desk.mjs';

export function switchSound(button){
  const {do:action='',speed}=button.dataset;
  if(speed!=null)return speed==='0'?'stop':'start';
  if(['begin','continue','learn','resumeMoment'].includes(action)
    ||/^(?:select|load|play):/.test(action))return 'engage';
  if(['nations','load'].includes(action))return 'latch';
  if(['roll','pace','day'].includes(action))return 'pin';
  if(['crt','pauseOrder','audio'].includes(action))return 'stop';
  if(button.matches('button.btn,button.square,button[aria-pressed],.console-keys button,.hud-top button,.hud-bottom button'))return 'key';
  return 'click';
}
