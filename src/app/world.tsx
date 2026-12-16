export default function World({ avatar, change }: { avatar: number; change: () => void }) {
  return <button onClick={change}>角色 {avatar + 1}</button>;
}
