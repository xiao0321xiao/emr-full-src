import CategoryDocList from '@client/src/components/CategoryDocList';

export default function IcuDocsPage() {
  return (
    <CategoryDocList
      title="重症监护文书"
      docIds={[168, 169, 170, 171, 172, 173]}
      basePath="/hospital/icu/docs"
      showCategoryTabs={false}
    />
  );
}
