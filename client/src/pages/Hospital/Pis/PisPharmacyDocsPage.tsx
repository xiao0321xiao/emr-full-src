import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PisPharmacyDocsPage() {
  return (
    <CategoryDocList
      title="药事管理文书"
      categories={['药事管理']}
      basePath="/hospital/pis/pharmacy-docs"
      showCategoryTabs={false}
    />
  );
}
