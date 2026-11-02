import CategoryDocList from '@client/src/components/CategoryDocList';

export default function PacsEndoscopyDocsPage() {
  return (
    <CategoryDocList
      title="内镜中心文书"
      docIds={[161, 162]}
      basePath="/hospital/pacs/endoscopy-docs"
      showCategoryTabs={false}
    />
  );
}
