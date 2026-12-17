import CategoryDocList from '@client/src/components/CategoryDocList';

export default function NutritionDocsPage() {
  return (
    <CategoryDocList
      title="临床营养文书"
      docIds={[196, 197]}
      basePath="/hospital/nutrition/docs"
      showCategoryTabs={false}
    />
  );
}
