import CategoryDocList from '@client/src/components/CategoryDocList';

export default function InfectionReportDocsPage() {
  return (
    <CategoryDocList
      title="院感公卫报告"
      categories={['院感公卫']}
      basePath="/hospital/infection/report-docs"
      showCategoryTabs={false}
    />
  );
}
