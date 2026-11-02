import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsRadiotherapyDocsPage() {
  return (
    <CategoryDocList
      title="放疗科文书"
      docIds={[158, 159, 160]}
      basePath="/hospital/pacs/radiotherapy-docs"
      showCategoryTabs={false}
    />
  );
}
