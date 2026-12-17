import CategoryDocList from '@client/src/components/CategoryDocList';

export default function InsuranceDocsPage() {
  return (
    <CategoryDocList
      title="财务医保文书"
      categories={['财务医保']}
      basePath="/hospital/insurance/docs"
      showCategoryTabs={false}
    />
  );
}
