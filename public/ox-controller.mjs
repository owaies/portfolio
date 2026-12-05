// Camera frames stay inside the video element and the local landmark detector.
const assets = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304"
const model = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
const clamp = v => Math.max(0,Math.min(1,v))

class HandTracker extends HTMLElement {
  connectedCallback() {
    this.events = new AbortController()
    this.video = document.createElement("video")
    this.video.muted = true
    this.video.playsInline = true
    this.video.hidden = true
    this.cursor = document.createElement("i")
    this.cursor.className = "ox-cursor"
    this.cursor.hidden = true
    this.append(this.video,this.cursor)
    const pause = () => { if(document.hidden) this.fail("Hand controls paused. Enable them again when ready.") }
    document.addEventListener("visibilitychange",pause,{signal:this.events.signal})
    window.addEventListener("pagehide",()=>this.stop(),{signal:this.events.signal})
    this.start()
  }
  report(message,failed=false){ this.dispatchEvent(new CustomEvent("tracker-status",{detail:{message,failed}})) }
  fail(message){this.stop();this.report(message,true)}
  async start(){
    const signal = this.events.signal
    try {
      const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:640,height:480},audio:false})
      if(signal.aborted){ stream.getTracks().forEach(t=>t.stop()); return }
      this.stream=stream
      this.video.srcObject=stream
      await this.video.play()
      this.report("Loading on-device hand tracking…")
      const {FilesetResolver,HandLandmarker}=await import(assets+"/vision_bundle.mjs")
      const files=await FilesetResolver.forVisionTasks(assets+"/wasm")
      if(signal.aborted)return
      const detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model},runningMode:"VIDEO",numHands:1})
      if(signal.aborted){detector.close();return}
      this.detector=detector
      this.report("Point to aim. Pinch and release over a control to select it.")
      this.frame()
    } catch(error){
      if(!signal.aborted)this.fail(error.name==="NotAllowedError"?"Camera access was declined. You can still browse with the buttons.":"Camera or hand tracking unavailable. You can still use touch, mouse, or keyboard.")
    }
  }
  frame(){
    if(this.events.signal.aborted)return
    const now=performance.now()
    if(this.video.readyState>=2 && now-(this.last||0)>45 && this.time!==this.video.currentTime){
      this.last=now;this.time=this.video.currentTime
      try{this.track(this.detector.detectForVideo(this.video,now).landmarks[0])}
      catch{this.fail("Hand tracking stopped. Enable it again to retry.");return}
    }
    this.raf=requestAnimationFrame(()=>this.frame())
  }
  track(points){
    if(!points){this.cursor.hidden=true;this.resetGrip();this.x=null;return}
    const finger=points[8], palm=Math.max(.04,distance(points[0],points[9]))
    const x=clamp((1-finger.x-.12)/.76)* (innerWidth-1), y=clamp((finger.y-.12)/.76)*(innerHeight-1)
    this.y=this.x==null?y:this.y*.55+y*.45
    this.x=this.x==null?x:this.x*.55+x*.45
    this.cursor.hidden=false
    this.cursor.style.transform=`translate3d(${this.x}px,${this.y}px,0)`
    const over=document.elementFromPoint(this.x,this.y)
    const target=over?.closest('a[href],button:not(:disabled),summary')
    const ratio=distance(points[4],finger)/palm
    const pinched=ratio<(this.grab ? .48 : .32)
    if(pinched && !this.grab)this.grab={active:true,x:this.x,target,deck:!!over?.closest('#projects,.ox-hero')}
    this.cursor.classList.toggle("gripping",pinched)
    if(this.grab?.deck){
      const surface=document.querySelector(".ox-site")
      surface?.classList.toggle("ox-grabbed",pinched)
      surface?.style.setProperty("--ox-drag",Math.max(-12,Math.min(12,(this.x-this.grab.x)/innerWidth*45))+"deg")
    }
    if(!pinched && this.grab){
      const held=this.grab;this.resetGrip()
      if(held.deck && Math.abs(this.x-held.x)>innerWidth*.12)document.querySelector(this.x<held.x?'[data-ox-next]':'[data-ox-prev]')?.click()
      else if(target && target===held.target && Math.abs(this.x-held.x)<50)target.click()
      return
    }
    const open=[8,12,16,20].every(tip=>distance(points[tip],points[0])>distance(points[tip-2],points[0])*1.12)
    if(open&&!pinched){
      const offset=points[9].y-.5
      if(Math.abs(offset)>.12)window.scrollBy({top:Math.sign(offset)*(Math.abs(offset)-.12)*105,behavior:"instant"})
    }
  }
  resetGrip(){
    this.grab=null
    const surface=document.querySelector(".ox-site")
    surface?.classList.remove("ox-grabbed")
    surface?.style.removeProperty("--ox-drag")
  }
  stop(){
    this.resetGrip()
    this.events?.abort()
    cancelAnimationFrame(this.raf)
    this.stream?.getTracks().forEach(t=>t.stop())
    if(this.video)this.video.srcObject=null
    this.detector?.close()
    this.detector=null
    if(this.cursor)this.cursor.hidden=true
  }
  disconnectedCallback(){this.stop()}
}
if(!customElements.get("ox-hand-tracker"))customElements.define("ox-hand-tracker",HandTracker)
