import test from 'node:test';
import assert from 'node:assert/strict';
import { selectRoles, runJarvis } from '../agent/jarvis.js';
test('deduplicates and caps specialist selection',()=>assert.deepEqual(selectRoles(['backend','backend','unknown','review','qa','ai']),['backend','review','qa']));
test('advisory orchestration survives one failed specialist',async()=>{
 const client={chat:{completions:{create:async request=>{
 if(request.response_format)return {choices:[{message:{content:'{"ids":["backend","review"]}'}}]};
 if(request.messages[0].content.includes('Role reference:')){
 if(request.messages[0].content.includes('Code Reviewer Agent'))throw Error('unavailable');
 return {choices:[{message:{content:'Architecture advice'}}]};
 }
 assert.equal(JSON.parse(request.messages[1].content).failed,1);
 return {choices:[{message:{content:'Summary'}}]};
 }}}};
 assert.deepEqual(await runJarvis('Design a system',client),{reply:'Summary',specialists:['backend'],failed:1});
});
