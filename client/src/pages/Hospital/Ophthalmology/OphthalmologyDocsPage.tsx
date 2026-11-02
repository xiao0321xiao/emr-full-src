import CategoryDocList from '@client/src/components/CategoryDocList';

export default function OphthalmologyDocsPage() {
  return (
    <CategoryDocList
      title="眼科医学文书"
      docIds={[191]}
      basePath="/hospital/ophthalmology/docs"
      showCategoryTabs={false}
    />
  );
}
