import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmergencyDocsPage() {
  return (
    <CategoryDocList
      title="急诊医学文书"
      docIds={[178, 179, 180]}
      basePath="/hospital/emergency/docs"
      showCategoryTabs={false}
    />
  );
}
