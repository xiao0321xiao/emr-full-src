import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EquipmentDocsPage() {
  return (
    <CategoryDocList
      title="设备后勤文书"
      docIds={[231, 232, 233, 234, 235, 236, 237, 238, 239, 240]}
      basePath="/hospital/equipment/docs"
      showCategoryTabs={false}
    />
  );
}
