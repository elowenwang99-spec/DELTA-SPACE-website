'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>内容暂时无法显示</h1>
      <p>请稍后重试。若持续失败，请联系维护人员。</p>
      <button onClick={reset}>重新加载</button>
    </section>
  );
}
