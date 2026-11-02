import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsCssdDocsPage() {
  return (
    <CategoryDocList
      title="消毒供应文书"
      docIds={[163, 164, 165, 166]}
      basePath="/hospital/pacs/cssd-docs"
      showCategoryTabs={false}
    />
  );
}
