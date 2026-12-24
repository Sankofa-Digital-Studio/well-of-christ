import test from 'node:test';import assert from 'node:assert/strict';import handler,{summarize,validateRows} from '../api/woc-leadership.js';
const row={id:'1',name:'Synthetic Person',email:'synthetic@example.invalid',mobile:'',attendance:'Yes',platform:'Google Meet',people:'3 or more',connection:'Wi-Fi',assistance:'Yes'};
test('summary excludes contact fields and distinguishes lower bound',()=>{const result=summarize([row]);assert.equal(result.people,3);assert.equal(result.atLeast,true);assert.equal(result.meet,1);assert.equal(result.help,1);assert.equal(result.name,undefined);});
test('invalid/duplicate sync data rejected',()=>{assert.throws(()=>validateRows([row,row]));assert.throws(()=>validateRows([{...row,mobile:19}]));assert.equal(validateRows([row])[0].id,'1');});
const invoke=async(req)=>{let code,payload;const res={setHeader(){},status(x){code=x;return this},json(x){payload=x;return this}};await handler(req,res);return {code,payload};};
test('anonymous access denied',async()=>{const x=await invoke({method:'POST',query:{route:'members'},headers:{origin:'https://example.test',host:'example.test'}});assert.equal(x.code,401);});
test('cross origin requests denied',async()=>{const x=await invoke({method:'POST',query:{route:'session'},headers:{origin:'https://other.test',host:'example.test'}});assert.equal(x.code,403);});
test('sync without secret denied',async()=>{const x=await invoke({method:'POST',query:{route:'sync'},headers:{},body:{rows:[row]}});assert.equal(x.code,401);});
