import {contentRepository} from '@/lib/content/repository';
import {publicEvents} from '@/lib/content/public-events';
export const dynamic='force-static';
export async function GET(){return Response.json(publicEvents(await contentRepository.getEvents()))}
