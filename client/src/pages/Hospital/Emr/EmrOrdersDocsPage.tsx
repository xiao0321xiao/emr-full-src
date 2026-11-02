import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmrOrdersDocsPage() {
  return (
    <CategoryDocList
      title="医嘱处方文书"
      categories={['医嘱处方']}
      basePath="/hospital/emr/orders-docs"
      showCategoryTabs={false}
    />
  );
}
