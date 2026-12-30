import test from 'node:test';import assert from 'node:assert/strict';import {fresh,add,valid} from '../js/core/state.js';import {advance,initClock,setBreeding,setBreedingRate} from '../js/core/time.js';import {exportBackup,importBackup} from '../js/core/save.js';
const H=3600000;function setup(){let s=fresh();initClock(s,0);add(s,'枝',0);add(s,'枝',0);return s}
test('first birth at 36h, parent snapshot, repeat at 48h',()=>{let s=setup();advance(s,36*H-1);assert.equal(s.stocks.length,2);advance(s,36*H,()=>0);assert.equal(s.stocks.length,3);assert.equal(s.stocks[2].bornAt,36*H);assert.equal(s.stocks[2].parents.length,2);advance(s,48*H,()=>0);assert.equal(s.stocks.length,4);assert.ok(valid(s))});
test('off freezes cooldown but not growth',()=>{let s=setup();setBreeding(s,false,0);advance(s,48*H);assert.equal(s.stocks[0].matureAt,24*H);assert.equal(s.stocks[0].breedingRemainingSeconds,43200);setBreeding(s,true,48*H);advance(s,60*H);assert.equal(s.stocks.length,3)});
test('rate applies prospectively',()=>{let s=setup();setBreedingRate(s,2,30*H);advance(s,33*H);assert.equal(s.stocks.length,3)});
test('offline descendants and capacity',()=>{let s=setup();advance(s,365*24*H,()=>0);assert.ok(s.stocks.some(a=>a.parents.some(p=>p.id>2)));assert.ok(s.stocks.length<=25);assert.ok(valid(s))});
test('different species cannot breed',()=>{let s=setup();s.stocks[1].species='球';advance(s,168*H);assert.equal(s.stocks.length,2)});
test('backup restore no elapsed progress',()=>{let s=setup();advance(s,30*H);let r=importBackup(exportBackup(s),100*H);assert.equal(r.stocks[0].breedingRemainingSeconds,21600);advance(r,106*H);assert.equal(r.stocks.length,3)});
test('invalid backup rejected',()=>assert.throws(()=>importBackup('{}')));
