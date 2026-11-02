import CategoryDocList from '@client/src/components/CategoryDocList';

export default function HrpAdminDocsPage() {
  return (
    <CategoryDocList
      title="行政管理文书"
      categories={['行政管理']}
      basePath="/hospital/hrp/admin-docs"
      showCategoryTabs={false}
    />
  );
}
