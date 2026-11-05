import { useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  createTemplate,
} from '@client/src/data/unified-templates';

interface TemplateCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (templateId: string) => void;
  defaultCategoryId?: string;
}

const PAPER_SIZES: ('A4' | 'A5' | 'B5')[] = ['A4', 'A5', 'B5'];
const FONT_FAMILIES = ['宋体', '仿宋', '黑体', '楷体'];

export default function TemplateCreateDialog({
  open,
  onOpenChange,
  onCreated,
  defaultCategoryId,
}: TemplateCreateDialogProps) {
  // New templates always go into custom category
  const initialCategoryId = 'cat_custom';

  const [form, setForm] = useState({
    name: '',
    paperSize: 'A4' as 'A4' | 'A5' | 'B5',
    fontFamily: '宋体',
    fontSize: 14,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setForm({
      name: '',
      paperSize: 'A4',
      fontFamily: '宋体',
      fontSize: 14,
    });
    setErrors({});
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) {
      newErrors.name = '请输入模板名称';
    }
    if (!form.fontSize || form.fontSize <= 0) {
      newErrors.fontSize = '请输入有效的字体大小';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = () => {
    if (!validate()) return;

    const newTemplate = createTemplate({
      name: form.name.trim(),
      category: '自定义模板',
      categoryId: 'cat_custom',
      version: 'V1.0',
      paperSize: form.paperSize,
      source: 'custom',
      fontFamily: form.fontFamily,
      fontSize: form.fontSize,
      content: '<p><br></p>',
      fields: [],
      createdBy: '当前用户',
      updatedBy: '当前用户',
      audited: false,
    });

    toast.success('模板创建成功');
    onCreated(newTemplate.id);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>新建模板</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-2">
          {/* 模板名称 */}
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="tpl-name">
              模板名称 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tpl-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="如 入院记录"
              className={errors.name ? 'border-red-400' : ''}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* 纸张大小 */}
          <div className="space-y-1.5">
            <Label htmlFor="tpl-paper">纸张大小</Label>
            <Select
              value={form.paperSize}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  paperSize: v as 'A4' | 'A5' | 'B5',
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAPER_SIZES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 段落字体 */}
          <div className="space-y-1.5">
            <Label htmlFor="tpl-font">段落字体</Label>
            <Select
              value={form.fontFamily}
              onValueChange={(v) => setForm({ ...form, fontFamily: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_FAMILIES.map((f) => (
                  <SelectItem key={f} value={f}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 字体大小 */}
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="tpl-fontsize">字体大小 (px)</Label>
            <Input
              id="tpl-fontsize"
              type="number"
              value={form.fontSize}
              onChange={(e) =>
                setForm({ ...form, fontSize: Number(e.target.value) })
              }
              min={8}
              max={72}
              className={errors.fontSize ? 'border-red-400' : ''}
            />
            {errors.fontSize && (
              <p className="text-xs text-red-500">{errors.fontSize}</p>
            )}
          </div>

          <div className="col-span-2">
            <p className="text-xs text-slate-500">
              新建模板将归入「自定义模板」分类，保存后可在编辑器中继续编辑内容。
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            取消
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-blue-600 hover:bg-blue-700"
          >
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
