export interface ExamItem {
  id: string;
  name: string;
  code: string;
  category: string;
  type: 'lab' | 'imaging' | 'function' | 'pathology' | 'nuclear' | 'endoscopy';
  price?: number;
  unit?: string;
  specimen?: string;
  description?: string;
  subCategory?: string;
  aliases?: string[];
}
