import test from 'node:test';import assert from 'node:assert/strict';import {fresh,add,valid} from '../js/core/state.js';import {initClock,advance,tap,setRate,remaining} from '../js/core/time.js';import {save,load} from '../js/core/save.js';
const H=3600000;function setup(){let s=fresh();initClock(s,0);let a=add(s,'枝',0);return [s,a]}
test('24h maturity exact',()=>{let [s,a]=setup();advance(s,24*H-1000);assert.equal(a.growthSeconds,86399);advance(s,24*H);assert.equal(a.matureAt,24*H);advance(s,168*H);assert.equal(a.growthSeconds,86400);assert.ok(valid(s))});
test('tap cap 12h',()=>{let [s,a]=setup();for(let i=0;i<400;i++)tap(s,a.id,0);assert.equal(a.tapReductionSeconds,43200);assert.equal(a.growthSeconds,43200);advance(s,12*H);assert.equal(a.matureAt,12*H)});
test('late taps can finish',()=>{let [s,a]=setup();advance(s,18*H);for(let i=0;i<180;i++)tap(s,a.id,18*H);assert.equal(a.matureAt,18*H);assert.equal(a.tapReductionSeconds,21600)});
test('equipment prospective only',()=>{let [s,a]=setup();setRate(s,2,12*H);assert.equal(a.growthSeconds,43200);assert.equal(remaining(s,a),21600);advance(s,18*H);assert.equal(a.matureAt,18*H)});
test('clock rollback no growth or tap',()=>{let [s,a]=setup();advance(s,H);assert.equal(advance(s,0),false);assert.equal(tap(s,a.id,0),0);advance(s,2*H);assert.equal(a.growthSeconds,7200)});
test('new stock does not inherit elapsed time',()=>{let [s]=setup();advance(s,12*H);let b=add(s,'球',12*H);advance(s,13*H);assert.equal(b.growthSeconds,3600)});
test('growth survives save reload',()=>{let [s,a]=setup();tap(s,a.id,0);advance(s,6*H);let m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};save(store,s,6*H);let r=load(store).state;assert.deepEqual(r,s);advance(r,7*H);assert.equal(r.stocks[0].growthSeconds,25320)});
test('legacy state initializes clock without retroactive growth',()=>{let [s,a]=setup();delete s.clockAt;delete s.growthRate;assert.ok(valid(s));advance(s,24*H);assert.equal(a.growthSeconds,0)});
