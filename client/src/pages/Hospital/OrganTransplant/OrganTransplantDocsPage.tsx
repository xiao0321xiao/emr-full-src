import CategoryDocList from '@client/src/components/CategoryDocList';

export default function OrganTransplantDocsPage() {
  return (
    <CategoryDocList
      title="器官移植文书"
      docIds={[216, 217]}
      basePath="/hospital/organ-transplant/docs"
      showCategoryTabs={false}
    />
  );
}
