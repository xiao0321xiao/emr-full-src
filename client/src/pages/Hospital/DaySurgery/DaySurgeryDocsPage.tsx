import CategoryDocList from '@client/src/components/CategoryDocList';

export default function DaySurgeryDocsPage() {
  return (
    <CategoryDocList
      title="日间医疗文书"
      docIds={[220]}
      basePath="/hospital/day-surgery/docs"
      showCategoryTabs={false}
    />
  );
}
