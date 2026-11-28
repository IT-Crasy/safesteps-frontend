import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDrafts } from '../dev/draft-review.ts';

test('review page labels drafts, escapes text and offers only official publisher links', () => {
  const draft = { id:'KB-001',title:'Sample <title>', type:'guidance',summary:'Read this.',consequences:['Example consequence'],lesson:'Example lesson',modules:['register'],status:'draft',reviewedAt:null,organisation:'FTC',url:'https://consumer.ftc.gov/test' };
  const html = renderDrafts([draft,{...draft,id:'KB-002',url:'javascript:alert(1)'},{...draft,id:'KB-003',status:'reviewed'}]);
  assert.match(html,/Not approved/);assert.match(html,/Sample &lt;title&gt;/); assert.match(html,/Example consequence/);
  assert.match(html,/href="https:\/\/consumer.ftc.gov\/test"/);assert.doesNotMatch(html,/javascript:|KB-003/);
});
