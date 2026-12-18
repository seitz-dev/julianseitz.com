import type { Mesh } from 'three'
import type { computer } from './computer'

const keyNames:Record<string,string>={
  Backspace:'⌫', Enter:'↵', Shift:'⇧', CapsLock:'⇪', ArrowLeft:'←', ArrowRight:'→',
}
const shifted:Record<string,string>={
  '1':'!', '2':'@', '3':'#', '4':'$', '5':'%', '6':'^', '7':'&', '8':'*', '9':'(', '0':')',
  '-':'_', '=':'+', '[':'{', ']':'}', '\\':'|', ';':':', "'":'"', ',':'<', '.':'>', '/':'?', '\u0060':'~',
}

// Only the focused simulated computer receives input. This buffer never leaves the page.
export function typing(pc:ReturnType<typeof computer>) {
  let text=''
  let caret=0
  let shift=false
  let caps=false
  let editing=false
  const pressed=new Map<Mesh,number>()

  function clear(){
    editing=false
    caret=0
    text=''
    shift=caps=false
    pc.crt.write('')
  }

  function enter(value:string, key?:Mesh){
    const name=keyNames[value] ?? value
    const cap=key ?? pc.keys.find(k=>k.userData.label===name.toUpperCase() || shifted[k.userData.label]===name)
    if(cap) pressed.set(cap,.104)
    if(name==='↵') {
      clear()
      return
    }
    editing=true
    if(name==='⇪') caps=!caps
    else if(name==='⇧') shift=!shift
    else if(name==='←') caret=Math.max(0,caret-1)
    else if(name==='→') caret=Math.min(text.length,caret+1)
    else if(name==='⌫'){
      if(caret>0){
        text=text.slice(0,caret-1)+text.slice(caret)
        caret--
      }
    }else if(name==='Delete'){
      text=text.slice(0,caret)+text.slice(caret+1)
    }else{
      let insert=name
      if(key && /^[A-Z]$/.test(name)) insert=shift!==caps ? name : name.toLowerCase()
      else if(key && shift) insert=shifted[name] ?? name
      if(name==='⇥')insert='  '
      shift=false
      text=(text.slice(0,caret)+insert+text.slice(caret)).slice(-48)
      caret=Math.min(text.length,caret+insert.length)
    }
    pc.crt.write(text,caret)
  }

  function animate(dt:number,held:Mesh|undefined,instant:boolean){
    const response=instant?1:1-Math.exp(-dt*40)
    for(const key of pc.keys){
      const t=pressed.get(key) ?? 0
      const label=key.userData.label
      const down=(label==='⇪' && caps)||(label==='⇧' && shift)||key===held||(!instant && t>0)
      key.position.y+=(key.userData.rest-(down?.026:0)-key.position.y)*response
      if(t>0 && (instant||t<=dt))pressed.delete(key)
      else if(t>0)pressed.set(key,t-dt)
    }
  }
  return {enter,animate,clear,get editing(){return editing},get text(){return text}}
}

export function acceptsKey(key:string) {
  return key.length===1 || key==='Delete' || Object.hasOwn(keyNames,key)
}
