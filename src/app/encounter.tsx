import { sprite } from '@/lib/rooms';

export const conversations = [
  ['我刚抽到一封信。你要不要也转一次？', '去扭蛋机'],
  ['我在等下一场分享。一起看看最近有什么活动？', '翻开活动日历'],
  ['屏幕亮了！来看看有哪些伙伴和我们一起做事。', '看看合作伙伴'],
  ['我们刚聊出几个活动点子。你最想参加哪一个？', '看看新企划'],
  ['想认识这里的同学？他们把名片留在工位上了。', '翻翻团队名片'],
];
export const objects = [
  [
    [2, 43, 12, 45],
    [31, 44, 14, 21],
    [70, 39, 9, 18],
    [81, 46, 12, 40],
  ],
  [
    [5, 33, 23, 23],
    [29, 50, 23, 19],
    [53, 50, 13, 16],
  ],
  [
    [62, 30, 22, 20],
    [84, 36, 11, 33],
  ],
  [
    [23, 37, 17, 18],
    [60, 51, 13, 26],
    [74, 52, 11, 23],
  ],
  [
    [11, 51, 18, 36],
    [44, 47, 9, 27],
  ],
];
export function Encounter({
  room,
  avatar,
  talk,
}: {
  room: number;
  avatar: number;
  talk: () => void;
}) {
  const guest = (avatar + room + 1) % 6;
  const start = [58, 1, 80, 25, 36][room];
  return (
    <>
      <div className="effects" aria-hidden>
        {room === 0 && (
          <>
            <i className="signLight" />
            <i className="prize">✦</i>
          </>
        )}
        {room === 1 && <i className="stars">✦ ⋆ ✧</i>}
        {room === 2 && (
          <div className="projector">
            <b>Δ</b> DELTA SPACE
          </div>
        )}
        {room === 3 && (
          <i className="steam">
            <b />
            <b />
            <b />
          </i>
        )}
        {room === 4 && <i className="typing">•••</i>}
      </div>
      <button
        className="guest"
        style={
          {
            left: start + '%',
            '--route': room === 1 || room === 2 ? '60%' : '155%',
          } as React.CSSProperties
        }
        aria-label="和路过的访客聊天"
        onClick={(e) => {
          e.stopPropagation();
          talk();
        }}
      >
        <span>•••</span>
        <i
          style={
            {
              '--idle': 'url(' + sprite(guest) + ')',
              '--one': 'url(' + sprite(guest, 1) + ')',
              '--two': 'url(' + sprite(guest, 2) + ')',
            } as React.CSSProperties
          }
        />
      </button>
    </>
  );
}
