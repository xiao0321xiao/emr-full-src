import CategoryDocList from '@client/src/components/CategoryDocList';

export default function EmrInpatientDocsPage() {
  return (
    <CategoryDocList
      title="住院病案文书"
      categories={['住院病案']}
      basePath="/hospital/emr/inpatient-docs"
      showCategoryTabs={false}
      openInTab
    />
  );
}
