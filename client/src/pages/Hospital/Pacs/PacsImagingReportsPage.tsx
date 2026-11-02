import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsImagingReportsPage() {
  return (
    <CategoryDocList
      title="影像检查报告"
      categories={['检验检查报告']}
      basePath="/hospital/pacs/imaging-reports"
      showCategoryTabs={false}
    />
  );
}
