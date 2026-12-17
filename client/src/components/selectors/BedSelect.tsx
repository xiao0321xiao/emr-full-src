import { useEffect, useState, useMemo } from 'react';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { listBeds, listDepartments } from '@client/src/api/his';
import type { BedItem } from '@client/src/data/beds';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let departmentsPromise: Promise<Array<{ id: string; name: string }>> | null = null;

/** 床位接口按 deptId 过滤，组件外部多数传的是科室中文名，需要先换成真实 ID */
async function resolveDepartmentId(department: string): Promise<string> {
  if (UUID_RE.test(department)) return department;
  if (!departmentsPromise) {
    departmentsPromise = listDepartments().catch(() => {
      departmentsPromise = null;
      return [];
    });
  }
  const departments = await departmentsPromise;
  const exact = departments.find((dept) => dept.name === department);
  return exact?.id || department;
}

/** 将床位号格式化为 XXX床（按病区相对编号 001-100） */
function formatBedNo(bedNo: string): string {
  if (!bedNo) return '';
  const match = bedNo.match(/\d+/);
  if (!match) {
    if (bedNo.includes('床')) return bedNo;
    return `${bedNo}床`;
  }
  const num = parseInt(match[0], 10);
  const rel = ((num - 1) % 100) + 1;
  return `${String(rel).padStart(3, '0')}床`;
}

interface BedSelectBaseProps {
  department?: string;
  ward?: string;
  onlyEmpty?: boolean;
  placeholder?: string;
  width?: string;
  disabled?: boolean;
  allowCreate?: boolean;
  onCreate?: (keyword: string) => void;
  items?: BedItem[];
  /** 当前患者ID：该患者自己预约的床位允许选中（入院登记要用回自己约的床） */
  selfPatientId?: string;
}

interface BedSelectSingleProps extends BedSelectBaseProps {
  multiple?: false;
  value: string;
  onChange: (bed: BedItem) => void;
}

interface BedSelectMultiProps extends BedSelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (beds: BedItem[]) => void;
}

type BedSelectProps = BedSelectSingleProps | BedSelectMultiProps;

export function BedSelect(props: BedSelectProps) {
  const {
    department,
    ward,
    onlyEmpty = false,
    placeholder = '请选择床位',
    width,
    disabled,
    allowCreate = false,
    onCreate,
    items: itemsProp,
    selfPatientId,
  } = props;

  const multiple = props.multiple ?? false;
  const value = multiple ? props.value : props.value;
  const [remoteItems, setRemoteItems] = useState<BedItem[]>([]);
  const [customItems, setCustomItems] = useState<BedItem[]>([]);

  // 未显式传入床位列表时，从 HIS 后端按科室/病区实时加载，不再使用本地模拟床位
  useEffect(() => {
    if (itemsProp || (!department && !ward)) {
      setRemoteItems([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const deptId = department ? await resolveDepartmentId(department) : undefined;
        if (cancelled) return;
        const res = await listBeds({
          page: 1,
          pageSize: 500,
          deptId,
          // 病区名称在不同页面存在“精神科一病区/精神心理科一病区”这类差异，
          // 服务端按全等过滤会直接返回空；取回该科室全部床位后在前端按病区匹配。
          ward: deptId ? undefined : ward || undefined,
          status: onlyEmpty ? 'empty' : undefined,
        });
        if (cancelled) return;
        setRemoteItems(
          (res.items || []).map((bed) => ({
            id: bed.id,
            bedNo: bed.bedNo,
            department: bed.deptName || department || '',
            ward: bed.ward || ward || '',
            roomNo: bed.roomNo || '',
            bedType: bed.bedType || 'general',
            status: bed.status,
            price: 0,
            patientName: bed.patientName,
            patientId: bed.patientId,
            reservedAt: (bed as { reservedAt?: string }).reservedAt,
          })),
        );
      } catch {
        if (!cancelled) setRemoteItems([]);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [itemsProp, department, ward, onlyEmpty]);

  const baseItems = itemsProp ?? remoteItems;
  const allItems = useMemo(
    () => [...baseItems, ...customItems],
    [baseItems, customItems]
  );

  const valueArr = useMemo(
    () => (multiple ? (value as string[]) : value ? [value as string] : []),
    [value, multiple]
  );

  const displayItems = useMemo(() => {
    let items = allItems;
    // 按科室过滤
    if (department) {
      const exact = items.filter((bed) => bed.department === department);
      if (exact.length > 0) {
        items = exact;
      } else {
        // 模糊匹配
        items = items.filter(
          (bed) =>
            bed.department.includes(department) ||
            department.includes(bed.department)
        );
      }
    }
    // 按病区过滤
    if (ward) {
      const wardFiltered = items.filter((bed) => bed.ward === ward);
      if (wardFiltered.length > 0) {
        items = wardFiltered;
      } else {
        // 模糊匹配病区
        items = items.filter(
          (bed) => bed.ward && (bed.ward.includes(ward) || ward.includes(bed.ward))
        );
      }
    }
    // onlyEmpty 模式：只显示空床；否则展示全量床位（已占用/已预约置灰不可选）
    if (onlyEmpty) {
      items = items.filter((bed) => bed.status === 'empty');
    }
    // 确保选中床位在列表中，避免回显原始 ID
    if (valueArr.length > 0) {
      const existingIds = new Set(items.map((b) => b.id));
      const missing = valueArr.filter((v) => !existingIds.has(v));
      if (missing.length > 0) {
        const missingItems = missing
          .map((v) => allItems.find((b) => b.id === v))
          .filter((b): b is BedItem => b != null);
        if (missingItems.length > 0) {
          return [...missingItems, ...items];
        }
      }
    }
    return items;
  }, [allItems, department, ward, onlyEmpty, valueArr, multiple]);

  const handleCreate = (keyword: string) => {
    if (onCreate) {
      onCreate(keyword);
    } else {
      const newBed: BedItem = {
        id: `custom_bed_${Date.now()}`,
        bedNo: keyword,
        department: department || '自定义',
        ward: ward || '自定义',
        roomNo: '',
        bedType: 'general',
        status: 'empty',
        price: 0,
      };
      setCustomItems((prev) => [...prev, newBed]);
      if (multiple) {
        const current = allItems.filter((b) => valueArr.includes(b.id));
        (props as BedSelectMultiProps).onChange([...current, newBed]);
      } else {
        (props as BedSelectSingleProps).onChange(newBed);
      }
    }
  };

  const handleChange = (v: BedItem | BedItem[]) => {
    if (multiple) {
      (props as BedSelectMultiProps).onChange(v as BedItem[]);
    } else {
      (props as BedSelectSingleProps).onChange(v as BedItem);
    }
  };

  const statusMap: Record<string, { label: string; color: string }> = {
    empty: { label: '可用', color: 'text-emerald-700 bg-emerald-50 border border-emerald-200' },
    occupied: { label: '已占用', color: 'text-slate-500 bg-slate-100 border border-slate-200' },
    reserved: { label: '已预约', color: 'text-amber-700 bg-amber-50 border border-amber-200' },
    cleaning: { label: '清洁中', color: 'text-blue-700 bg-blue-50 border border-blue-200' },
    maintenance: { label: '维修', color: 'text-slate-500 bg-slate-100 border border-slate-200' },
  };

  const isBedDisabled = (bed: BedItem): boolean => {
    /* 该患者自己预约的床位不算被占：入院登记时要能选回自己那张床 */
    if (bed.status === 'reserved' && selfPatientId && bed.patientId === selfPatientId) return false;
    return bed.status === 'occupied' || bed.status === 'reserved' || bed.status === 'maintenance';
  };

  return (
    <SearchableSelect<BedItem>
      items={displayItems}
      value={(multiple ? valueArr : valueArr[0] ?? '') as string | string[]}
      onChange={handleChange}
      searchKeys={['bedNo', 'department', 'ward']}
      labelKey="bedNo"
      valueKey="id"
      placeholder={placeholder}
      allowCreate={allowCreate}
      onCreate={handleCreate}
      width={width}
      disabled={disabled}
      multiple={multiple}
      emptyText="无匹配床位"
      createText={(kw) => `新建床位：${kw}`}
      isItemDisabled={isBedDisabled}
      renderSelectedLabel={(item) => formatBedNo(item.bedNo)}
      renderItem={(item) => {
        const status = statusMap[item.status] || statusMap.empty;
        const disabled = isBedDisabled(item);
        const selfReserved = item.status === 'reserved' && !!selfPatientId && item.patientId === selfPatientId;
        let tooltip = '';
        if (item.status === 'occupied' && item.patientName) {
          tooltip = `已占用：${item.patientName}`;
        } else if (item.status === 'reserved') {
          const selfReserved = selfPatientId && item.patientId === selfPatientId;
          tooltip = selfReserved
            ? `本人已预约${item.patientName ? `：${item.patientName}` : ''}`
            : item.patientName
            ? `已预约：${item.patientName}`
            : item.reservedAt
            ? `已预约：${item.reservedAt}`
            : '已预约';
        } else if (item.status === 'maintenance') {
          tooltip = '维修中，暂不可用';
        } else if (disabled) {
          tooltip = `${status.label}，不可选择`;
        }
        return (
          <div className="flex items-center justify-between w-full" title={tooltip}>
            <div className="flex flex-col min-w-0">
              <span className={`text-sm font-medium ${disabled ? 'text-slate-400 line-through decoration-slate-300' : ''}`}>
                {formatBedNo(item.bedNo)}
              </span>
              <span className="text-xs text-slate-500 truncate">
                {item.roomNo ? `${item.roomNo} · ` : ''}{item.ward}
              </span>
            </div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0 ${status.color}`}
            >
              {selfReserved ? '本人已预约' : status.label}
            </span>
          </div>
        );
      }}
    />
  );
}

export default BedSelect;
