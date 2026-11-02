import CategoryDocList from '@client/src/components/CategoryDocList';

export default function ObstetricsDocsPage() {
  return (
    <CategoryDocList
      title="产科医学文书"
      docIds={[181, 182, 183, 265]}
      basePath="/hospital/obstetrics/docs"
      showCategoryTabs={false}
    />
  );
}
