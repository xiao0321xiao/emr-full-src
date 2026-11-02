import CategoryDocList from '@client/src/components/CategoryDocList';

export default function RehabDocsPage() {
  return (
    <CategoryDocList
      title="康复医学文书"
      docIds={[192, 193]}
      basePath="/hospital/rehab/docs"
      showCategoryTabs={false}
    />
  );
}
