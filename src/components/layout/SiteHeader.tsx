import Link from 'next/link';
export function SiteHeader({ brandName }: { brandName: string }) {
  return (
    <header>
      <Link className="brand" href="/">
        {brandName} △
      </Link>
      <nav aria-label="主导航">
        <Link href="/about">关于空间</Link>
        <Link href="/events">活动日历</Link>
        <Link href="/projects">项目</Link>
        <Link href="/team">团队</Link>
        <Link href="/partners">伙伴</Link>
        <Link href="/ideas">企划</Link>
        <Link href="/letters">来信</Link>
        <Link href="/albums">相册</Link>
        <Link href="/about#contact">联系合作</Link>
      </nav>
    </header>
  );
}
