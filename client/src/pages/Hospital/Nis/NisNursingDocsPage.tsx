import CategoryDocList from '@client/src/components/CategoryDocList';

export default function NisNursingDocsPage() {
  return (
    <CategoryDocList
      title="护理文书"
      categories={['护理文书']}
      basePath="/hospital/nis/nursing-docs"
      showCategoryTabs={false}
    />
  );
}
