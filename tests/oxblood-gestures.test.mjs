import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

test('point, pinch, release, drag, lost hand and palm scroll', () => {
  let Tracker, clicks=0, next=0, scroll=0
  const project={closest:s=>s.includes('#projects') ? {} : {click:()=>clicks++}}
  const target={click:()=>clicks++}
  project.closest=s=>s.includes('#projects') ? {} : target
  const surface={classList:{toggle(){},remove(){}},style:{setProperty(){},removeProperty(){}}}
  const context={HTMLElement:class{},customElements:{get(){},define(_,ctor){Tracker=ctor}},innerWidth:1000,innerHeight:800,
    document:{elementFromPoint:()=>project,querySelector:s=>s==='.ox-site'?surface:{click:()=>next++}},
    window:{scrollBy:()=>scroll++}}
  vm.runInNewContext(readFileSync('public/ox-controller.mjs','utf8'),context)
  const hand=new Tracker()
  hand.cursor={style:{},classList:{toggle(){}}}
  const points=Array.from({length:21},()=>({x:.5,y:.65}))
  points[0]={x:.5,y:.9};points[9]={x:.5,y:.6}
  function pose(x,pinch){points[8]={x,y:.35};points[4]={x:pinch?x:x+.22,y:.35};hand.track(points)}
  pose(.5,false);pose(.5,true);pose(.5,true);pose(.5,false)
  assert.equal(clicks,1)
  pose(.5,true);for(let i=0;i<7;i++)pose(.8,true);pose(.8,false)
  assert.equal(next,1);assert.equal(clicks,1)
  pose(.8,true);hand.track(undefined);pose(.8,false);assert.equal(clicks,1)
  points[9]={x:.5,y:.72};for(const tip of [8,12,16,20])points[tip]={x:.55,y:.25}
  hand.track(points);assert.ok(scroll>0)
})
