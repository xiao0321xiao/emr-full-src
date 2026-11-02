import CategoryDocList from '@client/src/components/CategoryDocList';

export default function HospiceDocsPage() {
  return (
    <CategoryDocList
      title="安宁疗护文书"
      docIds={[218, 219]}
      basePath="/hospital/hospice/docs"
      showCategoryTabs={false}
    />
  );
}
