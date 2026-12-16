import test from 'node:test';
import assert from 'node:assert/strict';
import { createRepository } from '../src/lib/content/create-repository';
import { loadLocalContent } from '../src/lib/content/adapters/local';
test('private content and drafts are not listed', async () => {
  const letter = {
    id: 'a',
    publicationStatus: 'published',
    isDemo: true,
    title: 'test',
    body: 'public',
    signature: 'A',
    private: 'PRIVATE_NOTE',
  };
  const r = createRepository({
    ...loadLocalContent(),
    explore: {
      letters: [
        letter,
        { ...letter, id: 'b', limited: true, body: 'PRIVATE_NOTE' },
        { ...letter, id: 'c', publicationStatus: 'draft' },
      ],
    },
  });
  const data = await r.getExplore();
  assert.equal(data.letters.length, 1);
  assert(!JSON.stringify(data).includes('PRIVATE_NOTE'));
});
