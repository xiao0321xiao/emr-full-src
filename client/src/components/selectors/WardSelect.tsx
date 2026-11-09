import { useState, useMemo, useEffect } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listWards } from '@client/src/api/his';
import type { HisWard } from '@shared/api.interface';
import { logger } from '@lark-apaas/client-toolkit/logger';

interface WardSelectBaseProps {
  /** 科室 ID，传了则只显示该科室下的病区 */
  departmentId?: string;
  /** 外部传入病区列表（传了就不走内部接口） */
  wards?: HisWard[];
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  triggerClassName?: string;
  /** 可编辑输入模式（默认 true） */
  editable?: boolean;
}

interface WardSelectSingleProps extends WardSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (ward: HisWard) => void;
}

interface WardSelectMultiProps extends WardSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (wards: HisWard[]) => void;
}

type WardSelectProps = WardSelectSingleProps | WardSelectMultiProps;

export function WardSelect(props: WardSelectProps) {
  const {
    departmentId,
    wards: wardsProp,
    placeholder = '请选择病区',
    width,
    disabled,
    allowCreate = true,
    onCreate,
    multiple = false,
    triggerClassName = '',
    editable = true,
  } = props;

  const value = multiple
    ? (props as WardSelectMultiProps).value
    : (props as WardSelectSingleProps).value;

  // 内部拉取病区数据（外部未传时使用）
  const [wards, setWards] = useState<HisWard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wardsProp) {
      setWards(wardsProp);
      setLoading(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await listWards(departmentId || undefined);
        if (!cancelled) {
          setWards(res.items || []);
        }
      } catch (e: unknown) {
        logger.error('加载病区列表失败', e);
        if (!cancelled) setWards([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [departmentId, wardsProp]);

  const baseItems = wardsProp && wardsProp.length > 0 ? wardsProp : wards;

  const [customItems, setCustomItems] = useState<HisWard[]>([]);
  const itemsWithCustom = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  // 确保当前值在列表中，支持自定义名称回显
  const items = useMemo(() => {
    const valArr = multiple
      ? (value as string[])
      : value ? [value as string] : [];
    if (valArr.length === 0) return itemsWithCustom;

    const existingWards = new Set(itemsWithCustom.map((w) => w.ward));
    const missing = valArr.filter((v) => !existingWards.has(v));
    if (missing.length === 0) return itemsWithCustom;

    const missingItems: HisWard[] = missing.map((v) => ({
      deptId: departmentId || '',
      deptName: '',
      ward: v,
      bedCount: 0,
    }));
    return [...itemsWithCustom, ...missingItems];
  }, [itemsWithCustom, value, multiple, departmentId]);

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newWard: HisWard = {
        deptId: departmentId || '',
        deptName: '',
        ward: keyword,
        bedCount: 0,
      };
      setCustomItems((prev) => [...prev, newWard]);
      if (multiple && props.multiple) {
        const current = itemsWithCustom.filter((w) =>
          (props as WardSelectMultiProps).value.includes(w.ward),
        );
        props.onChange([...current, newWard]);
      } else {
        (props as WardSelectSingleProps).onChange(newWard);
      }
    }
  };

  const handleChange = (v: HisWard | HisWard[]) => {
    if (multiple) {
      (props as WardSelectMultiProps).onChange(v as HisWard[]);
    } else {
      (props as WardSelectSingleProps).onChange(v as HisWard);
    }
  };

  const handleClear = () => {
    if (!multiple) {
      (props as WardSelectSingleProps).onChange({
        deptId: departmentId || '',
        deptName: '',
        ward: '',
        bedCount: 0,
      });
    }
  };

  return (
    <SearchableSelect<HisWard>
      items={items}
      value={value}
      onChange={handleChange}
      searchKeys={['ward', 'deptName']}
      labelKey="ward"
      valueKey="ward"
      placeholder={loading ? '加载中...' : placeholder}
      loading={loading}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled || loading}
      multiple={multiple}
      editable={editable && !multiple}
      onClear={!multiple ? handleClear : undefined}
      triggerClassName={triggerClassName}
      emptyText="无匹配病区"
      createText={(kw) => `新建病区：${kw}`}
      renderItem={(item) => (
        <div className="flex items-center justify-between w-full">
          <span className="text-sm font-medium text-slate-700">{item.ward}</span>
          {item.bedCount > 0 && (
            <span className="text-xs text-slate-400">
              床位 {item.bedCount} 张
            </span>
          )}
        </div>
      )}
      renderSelectedLabel={(item) => (
        <span className="truncate">{item.ward}</span>
      )}
    />
  );
}

export default WardSelect;
