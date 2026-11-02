import CategoryDocList from '@client/src/components/CategoryDocList';

export default function TransfusionDocsPage() {
  return (
    <CategoryDocList
      title="输血管理文书"
      categories={['输血科']}
      basePath="/hospital/transfusion/transfusion-docs"
      showCategoryTabs={false}
    />
  );
}
