import CategoryDocList from '@client/src/components/CategoryDocList';

/**
 * 富文本编辑器工作台：复用现有 309 份文书模板、患者选择、历史文书与 AI 回填链路。
 * 原先内嵌的 HM 独立 iframe 与本系统患者/文书库不通，这里不再作为主编辑器入口。
 */
export default function EmrWorkbenchPage() {
  return (
    <CategoryDocList
      title="富文本编辑器"
      basePath="/hospital/emr/workbench"
      showCategoryTabs
    />
  );
}
