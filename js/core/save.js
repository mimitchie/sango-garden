import {valid} from './state.js';
export const KEY='sango.core.v1',PREV=KEY+'.previous';
export function decode(raw){try{let s=JSON.parse(raw);return valid(s)?s:null}catch{return null}}
export function save(storage,state,now=Date.now()){if(!valid(state))throw Error('不正なデータ');let next={...state,savedAt:now};let old=storage.getItem(KEY);if(decode(old))storage.setItem(PREV,old);storage.setItem(KEY,JSON.stringify(next));state.savedAt=now;return now}
export function load(storage){let raw=storage.getItem(KEY),prev=storage.getItem(PREV),s=decode(raw);if(s)return {state:s,source:'main'};s=decode(prev);if(s)return {state:s,source:'previous'};return {state:null,source:raw!==null||prev!==null?'invalid':'empty'}}
export function exportBackup(s){if(!valid(s))throw Error('invalid state');return JSON.stringify(s,null,2)}
export function importBackup(raw,now=Date.now()){let s=decode(raw);if(!s||!Number.isFinite(now))throw Error('不正なバックアップ');let delta=now-(s.clockAt??s.savedAt??now);for(let a of s.stocks){a.bornAt+=delta;if(a.matureAt!==null)a.matureAt+=delta}s.clockAt=now;s.savedAt=now;s.debugOffset=0;return s}
