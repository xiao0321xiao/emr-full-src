import CategoryDocList from '@client/src/components/CategoryDocList';

export default function LisLabQcDocsPage() {
  return (
    <CategoryDocList
      title="检验质管文书"
      docIds={[148, 149, 150, 151]}
      basePath="/hospital/lis/lab-qc-docs"
      showCategoryTabs={false}
    />
  );
}
