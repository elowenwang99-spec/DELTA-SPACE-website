export function DemoBadge({ isDemo }: { isDemo: boolean }) {
  return isDemo ? <span className="badge">示例 · 非真实业务信息</span> : null;
}
