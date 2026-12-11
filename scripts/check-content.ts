import { bundleSchema } from '../src/lib/content/schema';
import { loadLocalContent } from '../src/lib/content/adapters/local';
const data = bundleSchema.parse(loadLocalContent());
console.log(
  `内容有效：站点1条、活动${data.events.length}条、项目${data.projects.length}条。示例不代表实际业务。`,
);
