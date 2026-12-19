const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const source = fs.readFileSync(__dirname + '/index.html', 'utf8')
const physics = source.slice(source.indexOf('const tracks='), source.indexOf('function loop()'))
const simulate = vm.runInThisContext(physics + `
 (function run(i, dx, idle, week=0){
  idx=i
  level=course(i,week)
  if (Math.abs(level.end * level.spb - 35) > 1e-9) throw Error("Wrong course length")
  if (level.targets.at(-1) + 4.5 >= level.end * level.unit) throw Error("Final jump truncated")
  resetPhysics()
  let n=0
  while (x < level.end * level.unit) {
   if (!idle) {
    const flight=level.flights.find(([a,b])=>x>=a&&x<b)
    if (flight) {
     const gate=level.danger.find(o=>o.k==='gate'&&o.a>x&&o.sign===1)
     const dest=gate&&gate.a<flight[1]?gate.h-[0,0,2.32,1.86,1.58][idx]-.39:2
     held=y+v*.82<dest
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
 for(let week=20801;week<20801+52*7;week+=7)assert.equal(simulate(i,.035,false,week),1000,'Week '+week+' course '+(i+1))
 console.log('Passed course', i+1)
}

// Releasing thrust must preserve upward momentum, then smoothly reverse it.
vm.runInNewContext(physics + `
 idx=2;level=course(idx);resetPhysics()
 x=level.flights[0][0]+3.6;y=2.9;held=true
 for(let i=0;i<20;i++) assert.equal(step(.03),undefined)
 const vy=v,altitude=y
 held=false;step(.03)
 assert(v>0 && v<vy && y>altitude)
 for(let i=0;i<20;i++) step(.03)
 assert(v<0)
 resetPhysics();held=true;step(.02);held=false
 let maxTurn=0
 while(!grounded){step(.02);maxTurn=Math.max(maxTurn,spin)}
 assert(maxTurn>6 && spin===0 && landing>0)
`,{assert})
console.log('Passed flight and landing checks')
