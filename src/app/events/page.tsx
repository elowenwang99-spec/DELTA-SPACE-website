import { contentRepository } from '@/lib/content/repository';
import { EventCard } from '@/components/events/EventCard';
export default async function Events() {
  const events = await contentRepository.getEvents();
  return (
    <>
      <h1>活动动态</h1>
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
