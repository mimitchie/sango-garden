import test from 'node:test';import assert from 'node:assert/strict';import {fresh,add,move,remove,valid} from '../js/core/state.js';import {save,load,KEY,PREV} from '../js/core/save.js';
const storage=()=>{let m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('roundtrip preserves all fields',()=>{let s=fresh(),a=add(s,'枝'),m=storage();move(s,a.id,24);save(m,s,123);assert.deepEqual(load(m).state,s)});
test('previous recovery',()=>{let s=fresh(),m=storage();add(s,'枝');save(m,s,1);add(s,'球');save(m,s,2);m.setItem(KEY,'broken');assert.equal(load(m).source,'previous');assert.equal(load(m).state.stocks.length,1)});
test('invalid data rejected',()=>{let s=fresh(),m=storage();add(s,'枝');add(s,'球');s.stocks[1].cell=s.stocks[0].cell;assert.equal(valid(s),false);assert.throws(()=>save(m,s));m.setItem(KEY,'{}');assert.equal(load(m).source,'invalid')});
test('capacity and ID monotonicity',()=>{let s=fresh();for(let i=0;i<25;i++)add(s,'枝');assert.equal(add(s,'枝'),null);assert.equal(move(s,1,1),false);remove(s,1);assert.equal(add(s,'花').id,26);assert.ok(valid(s))});
test('corrupt main never overwrites good previous',()=>{let s=fresh(),m=storage();save(m,s,1);save(m,s,2);let prev=m.getItem(PREV);m.setItem(KEY,'bad');save(m,s,3);assert.equal(m.getItem(PREV),prev)});
test('storage failure leaves timestamp unchanged',()=>{let s=fresh(),m=storage();m.setItem=()=>{throw Error('quota')};assert.throws(()=>save(m,s,1));assert.equal(s.savedAt,null)});
