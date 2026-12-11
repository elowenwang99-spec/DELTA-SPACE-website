export function ActionLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return null;
  return (
    <a className="action" href={href} target="_blank" rel="noopener noreferrer">
      {children} ↗
    </a>
  );
}
