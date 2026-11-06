import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Folder,
  FolderOpen,
  Plus,
  Edit3,
  Trash2,
  Eye,
  RefreshCw,
  FileText,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { Card } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import {
  getAllCategories,
  getTemplatesByCategory,
  getTemplateVersions,
  deleteTemplate,
  createTemplate,
  type UnifiedTemplate,
  type UnifiedCategory,
} from '@client/src/data/unified-templates';
import TemplateCreateDialog from './TemplateCreateDialog';
import { showConfirm } from '@lark-apaas/client-toolkit';

function formatDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface CategoryNodeProps {
  category: UnifiedCategory;
  level: number;
  selectedId: string;
  expanded: Set<string>;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

function CategoryNode({
  category,
  level,
  selectedId,
  expanded,
  onSelect,
  onToggle,
}: CategoryNodeProps) {
  const hasChildren = category.children && category.children.length > 0;
  const isExpanded = expanded.has(category.id);
  const isSelected = selectedId === category.id;

  return (
    <div>
      <div
        className={`flex items-center gap-1 px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors ${
          isSelected
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-slate-700 hover:bg-slate-100'
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => onSelect(category.id)}
      >
        {hasChildren ? (
          <button
            className="p-0.5 hover:bg-slate-200 rounded"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(category.id);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>
        ) : (
          <span className="w-3.5 h-3.5" />
        )}
        {hasChildren ? (
          isExpanded ? (
            <FolderOpen className="w-4 h-4 text-amber-500" />
          ) : (
            <Folder className="w-4 h-4 text-amber-500" />
          )
        ) : (
          <FileText className="w-4 h-4 text-slate-400" />
        )}
        <span className="flex-1 truncate">{category.name}</span>
        <span className="text-xs text-slate-400">({category.count})</span>
      </div>
      {hasChildren && isExpanded && (
        <div>
          {category.children!.map((child) => (
            <CategoryNode
              key={child.id}
              category={child}
              level={level + 1}
              selectedId={selectedId}
              expanded={expanded}
              onSelect={onSelect}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TemplateListPage() {
  const navigate = useNavigate();
  const categories = getAllCategories();
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const ids = new Set<string>();
    categories.forEach((c) => ids.add(c.id));
    return ids;
  });
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    categories[0]?.id ?? ''
  );
  const [templates, setTemplates] = useState<UnifiedTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [versions, setVersions] = useState<UnifiedTemplate[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    const list = getTemplatesByCategory(selectedCategoryId);
    setTemplates(list);
    setSelectedTemplateId('');
    setVersions([]);
  }, [selectedCategoryId]);

  useEffect(() => {
    if (selectedTemplateId) {
      setVersions(getTemplateVersions(selectedTemplateId));
    } else {
      setVersions([]);
    }
  }, [selectedTemplateId]);

  const selectedTemplate = templates.find(
    (t: UnifiedTemplate) => t.id === selectedTemplateId
  );
  const isOfficialTemplate = selectedTemplate?.source === 'doc';

  const handleToggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
  };

  const handleDoubleClick = (id: string) => {
    navigate(`/hospital/emr/templates/${id}`);
  };

  const handleNewTemplate = () => {
    setShowCreateDialog(true);
  };

  const handleEdit = () => {
    if (!selectedTemplateId) return;
    navigate(`/hospital/emr/templates/${selectedTemplateId}`);
  };

  const handleDelete = async () => {
    if (!selectedTemplateId) return;
    if (isOfficialTemplate) {
      toast.error('正式模板不可删除');
      return;
    }
    if (!await showConfirm('确定要删除该模板吗？')) return;
    const ok = deleteTemplate(selectedTemplateId);
    if (ok) {
      toast.success('模板已删除');
      const list = getTemplatesByCategory(selectedCategoryId);
      setTemplates(list);
      setSelectedTemplateId('');
      setVersions([]);
    }
  };

  const handlePreview = () => {
    if (!selectedTemplateId) return;
    toast.info('预览功能开发中');
  };

  const handleRefresh = () => {
    const list = getTemplatesByCategory(selectedCategoryId);
    setTemplates(list);
    if (selectedTemplateId) {
      setVersions(getTemplateVersions(selectedTemplateId));
    }
    toast.success('已刷新');
  };

  const handleCreated = (templateId: string) => {
    setShowCreateDialog(false);
    // Switch to custom category since new templates go there
    setSelectedCategoryId('cat_custom');
    const list = getTemplatesByCategory('cat_custom');
    setTemplates(list);
    navigate(`/hospital/emr/templates/${templateId}`);
  };

  const hasSelection = !!selectedTemplateId;
  const canDelete = hasSelection && !isOfficialTemplate;

  return (
    <div className="h-[calc(100vh-120px)] flex gap-4">
      {/* 左侧分类树 */}
      <Card className="w-60 flex-shrink-0 overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 text-sm">模板分类</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {categories.map((cat) => (
            <CategoryNode
              key={cat.id}
              category={cat}
              level={0}
              selectedId={selectedCategoryId}
              expanded={expanded}
              onSelect={setSelectedCategoryId}
              onToggle={handleToggleExpand}
            />
          ))}
        </div>
      </Card>

      {/* 右侧上下两部分 */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* 上：工具栏 + 模板列表 */}
        <Card className="flex-1 overflow-hidden flex flex-col">
          {/* 工具栏 */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <Button size="sm" onClick={handleNewTemplate} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4" />
              新建模板
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!hasSelection}
              onClick={handleEdit}
            >
              <Edit3 className="w-4 h-4" />
              修改模板
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!canDelete}
              onClick={handleDelete}
              className="text-red-600 border-red-200 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              删除模板
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!hasSelection}
              onClick={handlePreview}
            >
              <Eye className="w-4 h-4" />
              预览模板
            </Button>
            <div className="flex-1" />
            <Button size="sm" variant="outline" onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4" />
              刷新
            </Button>
          </div>

          {/* 模板列表表格 */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10">
                <tr>
                  <th className="text-left py-2.5 px-4 font-medium w-20">来源</th>
                  <th className="text-left py-2.5 px-4 font-medium">模板名称</th>
                  <th className="text-left py-2.5 px-4 font-medium w-32">模板分类</th>
                  <th className="text-left py-2.5 px-4 font-medium w-24">模板版本</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((t) => (
                  <tr
                    key={t.id}
                    className={`border-t border-slate-100 cursor-pointer transition-colors ${
                      selectedTemplateId === t.id
                        ? 'bg-blue-50'
                        : 'hover:bg-slate-50'
                    }`}
                    onClick={() => handleSelectTemplate(t.id)}
                    onDoubleClick={() => handleDoubleClick(t.id)}
                  >
                    <td className="py-2.5 px-4">
                      <Badge
                        variant="outline"
                        className={`text-xs border-0 ${
                          t.source === 'doc'
                            ? 'bg-blue-50 text-blue-600'
                            : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {t.source === 'doc' ? '正式' : '自定义'}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-500" />
                        <span className="font-medium text-slate-800">{t.name}</span>
                        {t.isSpecial && (
                          <Badge variant="outline" className="bg-red-50 text-red-600 border-0 text-xs">
                            特殊版式
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <Badge variant="outline" className="bg-blue-50 text-blue-600 border-0 text-xs">
                        {t.category}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{t.version}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {templates.length === 0 && (
              <div className="py-16 text-center text-slate-400 text-sm">
                <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                该分类下暂无模板
              </div>
            )}
          </div>
        </Card>

        {/* 下：版本列表 */}
        <Card className="h-64 flex-shrink-0 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-slate-800 text-sm">模板版本历史</h3>
          </div>
          <div className="flex-1 overflow-auto">
            {selectedTemplate && selectedTemplate.source === 'doc' ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
                <FileText className="w-10 h-10 text-slate-300" />
                <p>正式模板无历史版本</p>
                <p className="text-xs">当前版本：{selectedTemplate.version}</p>
              </div>
            ) : versions.length > 0 ? (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10">
                  <tr>
                    <th className="text-left py-2 px-4 font-medium">模板名称</th>
                    <th className="text-left py-2 px-4 font-medium w-20">创建人</th>
                    <th className="text-left py-2 px-4 font-medium w-28">创建日期</th>
                    <th className="text-left py-2 px-4 font-medium w-28">最后修改时间</th>
                    <th className="text-left py-2 px-4 font-medium w-20">审核人</th>
                    <th className="text-center py-2 px-4 font-medium w-20">是否审核</th>
                  </tr>
                </thead>
                <tbody>
                  {versions.map((v) => (
                    <tr
                      key={v.id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="py-2 px-4 text-slate-800">
                        <div className="flex items-center gap-2">
                          <span>{v.name}</span>
                          <Badge variant="outline" className="bg-slate-100 text-slate-600 border-0 text-xs">
                            {v.version}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-2 px-4 text-slate-600">{v.createdBy}</td>
                      <td className="py-2 px-4 text-slate-500 text-xs">
                        {formatDate(v.createdAt)}
                      </td>
                      <td className="py-2 px-4 text-slate-500 text-xs">
                        {formatDate(v.updatedAt)}
                      </td>
                      <td className="py-2 px-4 text-slate-600">{v.auditor || '-'}</td>
                      <td className="py-2 px-4 text-center">
                        <Badge
                          variant="outline"
                          className={`text-xs border-0 ${
                            v.audited
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {v.audited ? '已审核' : '未审核'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                请选择一个模板查看版本历史
              </div>
            )}
          </div>
        </Card>
      </div>

      <TemplateCreateDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreated={handleCreated}
        defaultCategoryId={selectedCategoryId}
      />
    </div>
  );
}
