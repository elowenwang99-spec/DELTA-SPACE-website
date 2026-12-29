import Link from 'next/link';
export function SiteHeader({ brandName }: { brandName: string }) {
  return (
    <header>
      <Link className="brand" href="/">
        {brandName} △
      </Link>
      <nav aria-label="主导航">
        <Link href="/#space">关于空间</Link>
        <Link href="/events">活动日历</Link>
        <Link href="/#partners">伙伴</Link>
        <Link href="/#contact">联系合作</Link>
      </nav>
    </header>
  );
}
