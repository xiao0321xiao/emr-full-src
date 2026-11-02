import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PsychologyDocsPage() {
  return (
    <CategoryDocList
      title="精神心理文书"
      docIds={[198, 199]}
      basePath="/hospital/psychology/docs"
      showCategoryTabs={false}
    />
  );
}
