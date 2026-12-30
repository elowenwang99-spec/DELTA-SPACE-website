import { activityForm } from '@/lib/forms';
export const dynamic = 'force-dynamic';
import { contentRepository } from '@/lib/content/repository';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ActionLink } from '@/components/common/ActionLink';
export default async function About() {
  const s = await contentRepository.getSite();
  return (
    <>
      <DemoBadge isDemo={s.isDemo} />
      <h1>关于空间</h1>
      <p className="lead">{s.oneLiner}</p>
      <div className="about-info">
        <section>
          <h2>理念与介绍</h2>
          <p>{s.mission}</p>
          <p>{s.about}</p>
        </section>
        <section id="host">
          <h2>我想办活动</h2>
          <p>已经和团队聊过？直接登记活动资料。第一次来？先分享你的想法，我们一起讨论合作形式。</p>
          <div className="actions">
            <ActionLink href={process.env.GUIDE_URL || null}>活动合作指南</ActionLink>
            <ActionLink href={activityForm}>填写活动预约表</ActionLink>
          </div>
        </section>
        <section id="contact">
          <h2>联系我们</h2>
          <p>{s.address}</p>
          <p>{s.contactText}</p>
          <ActionLink href={s.contactUrl}>公开联系入口</ActionLink>
        </section>
      </div>
    </>
  );
}
