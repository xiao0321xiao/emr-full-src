import CategoryDocList from '@client/src/components/CategoryDocList';

export default function LisLabReportsPage() {
  return (
    <CategoryDocList
      title="检验检查报告"
      categories={['检验检查报告']}
      basePath="/hospital/lis/lab-reports"
      showCategoryTabs={false}
    />
  );
}
