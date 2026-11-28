import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSchedule, allowedHomeEntity, homeRequest } from '../agent/jarvis-extras.js';
test('schedule bounds',()=>{const now=Date.now();assert.equal(validateSchedule(' plan ',new Date(now+60000).toISOString(),now).task,'plan');for(const at of ['bad',new Date(now-1000).toISOString(),new Date(now+31*86400000).toISOString()])assert.throws(()=>validateSchedule('plan',at,now));assert.throws(()=>validateSchedule('',new Date(now+60000).toISOString(),now));});
test('home allowlist excludes sensitive domains and unlisted devices',()=>{assert.equal(allowedHomeEntity('light.office','light.office,lock.front'),true);assert.equal(allowedHomeEntity('lock.front','lock.front'),false);assert.equal(allowedHomeEntity('light.other','light.office'),false);});
test('invalid home request never calls network',async()=>{await assert.rejects(homeRequest('lock.front','turn_on',()=>{throw Error('network called')}),/not allowed/);});
