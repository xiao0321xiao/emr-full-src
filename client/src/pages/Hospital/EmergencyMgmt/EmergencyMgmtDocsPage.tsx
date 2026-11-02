import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmergencyMgmtDocsPage() {
  return (
    <CategoryDocList
      title="应急管理文书"
      docIds={[260, 261]}
      basePath="/hospital/emergency-mgmt/docs"
      showCategoryTabs={false}
    />
  );
}
