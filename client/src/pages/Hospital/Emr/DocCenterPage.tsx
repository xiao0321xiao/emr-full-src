import CategoryDocList from '@client/src/components/CategoryDocList';

export default function DocCenterPage() {
  return (
    <CategoryDocList
      title="全部文书"
      basePath="/hospital/emr/center"
      showCategoryTabs
      openInTab
    />
  );
}
