import CategoryDocList from '@client/src/components/CategoryDocList';

export default function GynecologyDocsPage() {
  return (
    <CategoryDocList
      title="妇产科文书"
      docIds={[264]}
      basePath="/hospital/gynecology/docs"
      showCategoryTabs={false}
    />
  );
}
