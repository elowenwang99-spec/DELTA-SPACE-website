import Link from 'next/link';
export default function NotFound() {
  return (
    <section>
      <h1>未找到内容</h1>
      <p>这条记录不存在、尚未发布或已下线。</p>
      <Link className="action" href="/events">
        返回活动列表
      </Link>
    </section>
  );
}
