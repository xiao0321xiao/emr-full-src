import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsContrastDocsPage() {
  return (
    <CategoryDocList
      title="增强介入文书"
      docIds={[152, 153, 154, 155]}
      basePath="/hospital/pacs/contrast-docs"
      showCategoryTabs={false}
    />
  );
}
