import CategoryDocList from '@client/src/components/CategoryDocList';

export default function NewbornDocsPage() {
  return (
    <CategoryDocList
      title="新生儿/儿保文书"
      docIds={[184, 185, 186, 187, 188]}
      basePath="/hospital/newborn/docs"
      showCategoryTabs={false}
    />
  );
}
