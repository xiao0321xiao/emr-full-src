import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PathologyDocsPage() {
  return (
    <CategoryDocList
      title="病理科文书"
      docIds={[262]}
      basePath="/hospital/pathology/docs"
      showCategoryTabs={false}
    />
  );
}
