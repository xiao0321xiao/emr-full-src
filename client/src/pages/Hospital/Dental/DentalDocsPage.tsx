import CategoryDocList from '@client/src/components/CategoryDocList';

export default function DentalDocsPage() {
  return (
    <CategoryDocList
      title="口腔医学文书"
      docIds={[189, 190]}
      basePath="/hospital/dental/docs"
      showCategoryTabs={false}
    />
  );
}
