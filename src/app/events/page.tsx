import { contentRepository } from '@/lib/content/repository';
import { EventCard } from '@/components/events/EventCard';
import { EventCalendar } from '@/components/events/EventCalendar';
export const dynamic = 'force-dynamic';
export default async function Events() {
  const events = await contentRepository.getEvents();
  return (
    <>
      <EventCalendar events={events} />
      <h1 id="list">活动列表</h1>
      <p className="lead">空间内活动与主办、联合举办的异地活动，统一呈现地点和参与角色。</p>
      <div className="grid">
        {events.length ? (
          events.map((event) => <EventCard key={event.id} event={event} />)
        ) : (
          <p>暂无已发布活动。</p>
        )}
      </div>
    </>
  );
}
