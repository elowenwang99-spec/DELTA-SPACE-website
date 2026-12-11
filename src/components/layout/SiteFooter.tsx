import { ActionLink } from '../common/ActionLink';
export function SiteFooter({
  brandName,
  contactText,
  contactUrl,
}: {
  brandName: string;
  contactText: string;
  contactUrl: string | null;
}) {
  return (
    <footer>
      <strong>{brandName}</strong>
      <p>{contactText}</p>
      <ActionLink href={contactUrl}>联系空间</ActionLink>
      <p className="muted">基础仓库结构预览 · 页面中的示例不代表实际活动或入驻关系</p>
    </footer>
  );
}
