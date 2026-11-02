import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsNuclearMedDocsPage() {
  return (
    <CategoryDocList
      title="核医学文书"
      docIds={[156, 157]}
      basePath="/hospital/pacs/nuclear-med-docs"
      showCategoryTabs={false}
    />
  );
}
