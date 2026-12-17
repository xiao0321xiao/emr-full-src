import { useEffect, useState } from 'react';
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
import { Switch } from '@client/src/components/ui/switch';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import { RadioGroup, RadioGroupItem } from '@client/src/components/ui/radio-group';
import {
  createTemplate,
  getLeafCategories,
  type EmrTemplate,
  type TemplateCategory,
} from '@client/src/data/emr-templates';

interface TemplateCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (templateId: string) => void;
  defaultCategoryId?: string;
}

const PAPER_SIZES: EmrTemplate['paperSize'][] = ['A4', 'A5', 'B5'];
const FONT_FAMILIES = ['宋体', '仿宋', '黑体', '楷体'];

export default function TemplateCreateDialog({
  open,
  onOpenChange,
  onCreated,
  defaultCategoryId,
}: TemplateCreateDialogProps) {
  const { currentUser } = useHisAuth();
  const operatorName = currentUser?.realName || currentUser?.username || '';
  const [leafCategories, setLeafCategories] = useState<TemplateCategory[]>([]);

  const [form, setForm] = useState({
    code: '',
    name: '',
    categoryId: '',
    paperSize: 'A4' as EmrTemplate['paperSize'],
    fontFamily: '宋体',
    fontSize: 14,
    singleDoublePage: 'single' as 'single' | 'double',
    showHeaderFooter: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void getLeafCategories()
      .then((cats) => {
        if (!alive) return;
        setLeafCategories(cats);
        const preferred = defaultCategoryId && cats.some((c) => c.id === defaultCategoryId)
          ? defaultCategoryId
          : cats[0]?.id ?? '';
        setForm((prev) => (prev.categoryId ? prev : { ...prev, categoryId: preferred }));
      })
      .catch(() => {
        if (alive) toast.error('加载模板分类失败');
      });
    return () => { alive = false; };
  }, [open, defaultCategoryId]);

  const resetForm = () => {
    setForm({
      code: '',
      name: '',
      categoryId: defaultCategoryId && leafCategories.some((c) => c.id === defaultCategoryId)
        ? defaultCategoryId
        : leafCategories[0]?.id ?? '',
      paperSize: 'A4',
      fontFamily: '宋体',
      fontSize: 14,
      singleDoublePage: 'single',
      showHeaderFooter: true,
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
    if (!form.code.trim()) {
      newErrors.code = '请输入模板编码';
    }
    if (!form.name.trim()) {
      newErrors.name = '请输入模板名称';
    }
    if (!form.categoryId) {
      newErrors.categoryId = '请选择模板分类';
    }
    if (!form.fontSize || form.fontSize <= 0) {
      newErrors.fontSize = '请输入有效的字体大小';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = async () => {
    if (!validate()) return;

    const category = leafCategories.find((c) => c.id === form.categoryId);
    if (!category) {
      toast.error('分类无效');
      return;
    }

    try {
      const newTemplate = await createTemplate({
      code: form.code.trim(),
      name: form.name.trim(),
      category: category.name,
      categoryId: form.categoryId,
      version: 'V1.0',
      paperSize: form.paperSize,
      fontFamily: form.fontFamily,
      fontSize: form.fontSize,
      singleDoublePage: form.singleDoublePage,
      showHeaderFooter: form.showHeaderFooter,
      content: '',
      fields: [],
      createdBy: operatorName,
      updatedBy: operatorName,
      audited: false,
    });

      toast.success('模板创建成功');
      onCreated(newTemplate.id);
    } catch {
      toast.error('模板创建失败，请稍后重试');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>新建模板</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-2">
          {/* 模板编码 */}
          <div className="space-y-1.5">
            <Label htmlFor="tpl-code">
              模板编码 <span className="text-red-500">*</span>
            </Label>
            <Input
              id="tpl-code"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="如 EMR-PSY-001"
              className={errors.code ? 'border-red-400' : ''}
            />
            {errors.code && (
              <p className="text-xs text-red-500">{errors.code}</p>
            )}
          </div>

          {/* 模板名称 */}
          <div className="space-y-1.5">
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

          {/* 模板分类 */}
          <div className="space-y-1.5">
            <Label htmlFor="tpl-category">
              模板分类 <span className="text-red-500">*</span>
            </Label>
            <Select
              value={form.categoryId}
              onValueChange={(v) => setForm({ ...form, categoryId: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="请选择分类" />
              </SelectTrigger>
              <SelectContent>
                {leafCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-xs text-red-500">{errors.categoryId}</p>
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
                  paperSize: v as EmrTemplate['paperSize'],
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
          <div className="space-y-1.5">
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

          {/* 单双页 */}
          <div className="space-y-1.5">
            <Label>单双页</Label>
            <RadioGroup
              value={form.singleDoublePage}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  singleDoublePage: v as 'single' | 'double',
                })
              }
              className="flex flex-row gap-6 pt-1"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="single" id="page-single" />
                <label htmlFor="page-single" className="text-sm cursor-pointer">
                  单页
                </label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="double" id="page-double" />
                <label htmlFor="page-double" className="text-sm cursor-pointer">
                  双页
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* 显示页眉页脚 */}
          <div className="space-y-1.5">
            <Label>显示页眉页脚</Label>
            <div className="flex items-center gap-3 pt-1">
              <Switch
                checked={form.showHeaderFooter}
                onCheckedChange={(v) =>
                  setForm({ ...form, showHeaderFooter: v })
                }
              />
              <span className="text-sm text-slate-600">
                {form.showHeaderFooter ? '开启' : '关闭'}
              </span>
            </div>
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
