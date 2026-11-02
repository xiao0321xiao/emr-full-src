import CategoryDocList from '@client/src/components/CategoryDocList';

export default function DialysisDocsPage() {
  return (
    <CategoryDocList
      title="血液透析文书"
      docIds={[174, 175, 176, 177]}
      basePath="/hospital/dialysis/docs"
      showCategoryTabs={false}
    />
  );
}
