import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsPathologyDocsPage() {
  return (
    <CategoryDocList
      title="病理科文书"
      docIds={[144, 145, 146, 147]}
      basePath="/hospital/pacs/pathology-docs"
      showCategoryTabs={false}
    />
  );
}
