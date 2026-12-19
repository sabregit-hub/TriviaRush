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

// Exercise the actual answer shuffle, including save/reload validation.
const questions=source.slice(source.indexOf('function shuffle('), source.indexOf('const dev='))
vm.runInNewContext(questions + `
 const bank=Array(100).fill(['Sample','Correct','One','Two','Three'])
 const random=()=>()=>.5
 let saved
 const state={mixed:true}
 function save(){saved=JSON.stringify(state.orders)}
 const counts=[0,0,0,0]
 for(let trial=0;trial<10000;trial++){
  state.orders=null
  const correct=[]
  for(let i=0;i<5;i++){
   const q=question(i)
   assert.deepEqual([...q.choices].sort(),[0,1,2,3])
   state.orders=JSON.parse(saved)
   assert.deepEqual(question(i).choices,q.choices)
   const pos=q.choices.indexOf(0)
   correct.push(pos);counts[pos]++
  }
  assert(new Set(correct).size>1)
 }
 assert(counts.every(n=>n>11500&&n<13500))
 assert(!validOrders(Array(5).fill([0,0,2,3])))
 console.log('Correct positions in 50,000 questions (A/B/C/D)',counts)
`,{assert,console})

const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
vm.runInNewContext(physics + section('function drawBarrier(', 'function draw()') + `
 for(let i=0;i<5;i++)for(let w=0;w<52;w++){
  for(const o of course(i,20801+w*7).danger){
   if(o.k!=='gate'&&o.k!=='roof')continue
   const tip=446-o.h*49,lower=o.sign===-1
   const join=tip+(lower?24:-24)
   let teeth=0
   function rect(c,color,x,y,w,h){
    assert(Math.abs((lower?y:y+h)-join)<1e-6)
   }
   function path(c,v){
    assert.equal(v[1],join);assert.equal(v[3],tip);assert.equal(v[5],join);teeth++
   }
   drawBarrier(null,o,300,tip,'base','edge')
   assert.equal(teeth,o.k==='roof'?3:1)
  }
 }
`,{assert})
vm.runInNewContext(section('const retryFees=', 'function readGame(')+
 section('const total=', 'const backHome=')+section('function bankRun(', 'function showOffer(')+
 section('function finish(', 'function results(')+`
 const bonus=200,state={picked:0,runs:[]},maximum=1000
 function save(){} function ready(){} function showOffer(){}
 finish(800);assert.equal(total(),1000)
 buyRetry();buyRetry();assert.equal(total(),500)
 finish(800);buyRetry();assert.equal(total(),0)
 finish(300);assert(!canRetry());bankRun();assert.equal(total(),0)
 state.picked=0;finish(500);buyRetry();finish(1000)
 assert.equal(total(),750);assert(!canRetry())
`,{assert})
console.log('Passed barrier alignment and paid retry checks')
