import CategoryDocList from '@client/src/components/CategoryDocList';

export default function ResearchEthicsDocsPage() {
  return (
    <CategoryDocList
      title="科研伦理文书"
      docIds={[213, 214, 215]}
      basePath="/hospital/research-ethics/docs"
      showCategoryTabs={false}
    />
  );
}
