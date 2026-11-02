import CategoryDocList from '@client/src/components/CategoryDocList';

export default function MedicalAffairsDocsPage() {
  return (
    <CategoryDocList
      title="医务管理文书"
      docIds={[202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 266]}
      basePath="/hospital/medical-affairs/docs"
      showCategoryTabs={false}
    />
  );
}
