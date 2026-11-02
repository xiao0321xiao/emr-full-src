import CategoryDocList from '@client/src/components/CategoryDocList';

export default function MedicalRecordsDocsPage() {
  return (
    <CategoryDocList
      title="病案信息文书"
      categories={['信息病案']}
      basePath="/hospital/medical-records/docs"
      showCategoryTabs={false}
    />
  );
}
