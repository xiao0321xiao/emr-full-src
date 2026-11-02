import CategoryDocList from '@client/src/components/CategoryDocList';

export default function OrSurgeryDocsPage() {
  return (
    <CategoryDocList
      title="手术麻醉文书"
      categories={['手术麻醉']}
      basePath="/hospital/or/surgery-docs"
      showCategoryTabs={false}
    />
  );
}
