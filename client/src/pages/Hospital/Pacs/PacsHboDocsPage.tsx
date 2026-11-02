import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsHboDocsPage() {
  return (
    <CategoryDocList
      title="高压氧文书"
      docIds={[167]}
      basePath="/hospital/pacs/hbo-docs"
      showCategoryTabs={false}
    />
  );
}
