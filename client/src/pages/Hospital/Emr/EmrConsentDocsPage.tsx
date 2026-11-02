import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmrConsentDocsPage() {
  return (
    <CategoryDocList
      title="知情同意书"
      categories={['知情同意书']}
      basePath="/hospital/emr/consent-docs"
      showCategoryTabs={false}
    />
  );
}
