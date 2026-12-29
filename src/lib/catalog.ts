import { contentRepository as repo } from './content/repository';
import { rooms } from './rooms';
import { scheduled } from './content/event-view';
export async function catalog() {
  const { members, letters, ideas } = await repo.getExplore();
  return [
    ...rooms.map((r, i) => ({ key: '建筑:' + r.key, title: r.name, url: '#' + i })),
    ...members.map((m, i) => ({
      key: '名片:' + m.id,
      title: m.nickname || 'Delta Group · ' + (i + 1),
      url: m.nickname ? '/team/' + m.id : '/team',
      portrait: m.portrait,
    })),
    ...(await repo.getEvents()).filter(scheduled).map((e) => ({
      key: '票根:' + e.id,
      title: e.title,
      url: '/events/' + e.id,
      ticket: e.poster,
    })),
    ...(await repo.getProjects()).map((p) => ({
      key: '拼图:' + p.id,
      title: p.name,
      url: '/projects/' + p.id,
    })),
    ...ideas.map((e) => ({ key: '灯泡:' + e.id, title: e.title, url: '/ideas/' + e.id })),
    ...letters.map((e) => ({ key: '信封:' + e.id, title: e.title, url: '/letters/' + e.id })),
  ];
}
