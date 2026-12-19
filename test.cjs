const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const source = fs.readFileSync(__dirname + '/index.html', 'utf8')
const physics = source.slice(source.indexOf('const tracks='), source.indexOf('function loop()'))
const simulate = vm.runInNewContext(physics + `
 (function run(i, dx, idle){
  idx=i
  level=course(i)
  resetPhysics()
  let n=0
  while (x < level.end * level.unit) {
   if (!idle) {
    const flight=level.flights.find(([a,b])=>x>=a&&x<b)
    if (flight) {
     const gate=level.danger.find(o=>o.k==='gate'&&o.a>x&&o.sign===1)
     const dest=gate&&gate.a<flight[1]?gate.h-[0,0,2.32,1.86,1.58][idx]-.39:2
     held=y<dest
    } else held=false
    if (x>=level.targets[n]) {queue=.8;n++}
   }
   let fail=step(dx)
   if (fail) return fail
  }
  return points()
 })`)
for(let i=0;i<5;i++){
 for(let dx of [.017,.027,.035]) assert.equal(simulate(i,dx,false),1000)
 assert.equal(simulate(i,.035,true),'Spike hit')
 console.log('Passed course', i+1)
}
