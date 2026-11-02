import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PhysicalExamDocsPage() {
  return (
    <CategoryDocList
      title="健康体检文书"
      docIds={[200, 201]}
      basePath="/hospital/physical-exam/docs"
      showCategoryTabs={false}
    />
  );
}
