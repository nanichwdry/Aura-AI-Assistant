import test from 'node:test';
import assert from 'node:assert/strict';
import { consultSpecialist, specialistIds, specialistCatalog } from '../agent/specialists.js';
test('all vendored profiles load and use advisory-only requests', async () => {
  for (const specialist of specialistIds) {
    const client = { chat: { completions: { create: async request => {
      assert.equal(request.messages[1].content, 'Review this design');
      assert.match(request.messages[0].content, /No tools are available/);
      assert.match(request.messages[0].content, /Role reference/);
      assert.equal(request.tools, undefined);
      return { choices: [{ message: { content: 'Advice' } }] };
    } } } };
    assert.deepEqual(await consultSpecialist({ specialist, task: 'Review this design' }, client), {success:true,specialist,advice:'Advice'});
  }
});
test('reject unknown IDs and invalid tasks before model calls', async () => {
  for (const input of [{specialist:'../../etc/passwd',task:'x'},{specialist:'backend',task:''},{specialist:'backend',task:'x'.repeat(20001)},null]) {
    assert.equal((await consultSpecialist(input, null)).success,false);
  }
});

test('catalog matches routable roles', () => {
  assert.equal(specialistIds.length, 35);
  assert.deepEqual(specialistCatalog.map(x => x.id), specialistIds);
  assert.equal(new Set(specialistIds).size, specialistIds.length);
});
