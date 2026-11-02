import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmrOutpatientDocsPage() {
  return (
    <CategoryDocList
      title="门急诊文书"
      categories={['门急诊病历']}
      basePath="/hospital/emr/outpatient-docs"
      showCategoryTabs={false}
    />
  );
}
