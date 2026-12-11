import 'server-only';
import { createRepository } from './create-repository';
import { loadLocalContent } from './adapters/local';
// This composition point is where a future server-side source adapter is injected.
export const contentRepository = createRepository(loadLocalContent());
