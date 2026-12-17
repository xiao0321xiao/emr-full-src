import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmrSpecialtyDocsPage() {
  return (
    <CategoryDocList
      title="专科记录"
      categories={['专科记录']}
      basePath="/hospital/emr/specialty-docs"
      showCategoryTabs={false}
    />
  );
}
