import CategoryDocList from '@client/src/components/CategoryDocList';

export default function TcmDocsPage() {
  return (
    <CategoryDocList
      title="中医学文书"
      docIds={[194, 195]}
      basePath="/hospital/tcm/docs"
      showCategoryTabs={false}
    />
  );
}
