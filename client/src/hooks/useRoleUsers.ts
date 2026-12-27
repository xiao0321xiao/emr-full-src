import { useState, useEffect, useMemo, useRef } from 'react';
import { listUsers } from '@client/src/api/his';
import type { HisUser, HisUserRole } from '@shared/api.interface';

interface PersonInfo {
  id: string;
  name: string;
  title: string;
  department: string;
}

interface UseRoleUsersOptions {
  role: HisUserRole;
  departmentFilter?: string;
}

// ========== 角色用户全局缓存（5 分钟 TTL + 在途请求去重）==========
const CACHE_TTL = 5 * 60 * 1000;
const _userCache = new Map<string, PersonInfo[]>();
const _userPromises = new Map<string, Promise<PersonInfo[]>>();
const _userExpiry = new Map<string, number>();

/* 固定置顶名单：护士选择器里「乐辰」永久排第一（不受科室筛选与拼音排序影响） */
const PINNED_BY_ROLE: Partial<Record<HisUserRole, string[]>> = {
  nurse: ['乐辰'],
};

/* 固定人员信息覆盖：乐辰 主任护师 / 精神病学科 */
const PERSON_OVERRIDES: Record<string, Partial<PersonInfo>> = {
  乐辰: { title: '主任护师', department: '精神病学科' },
};

function applyPinnedAndOverrides(role: HisUserRole, list: PersonInfo[]): PersonInfo[] {
  const overrideApplied = list.map((p) => {
    const patch = PERSON_OVERRIDES[p.name];
    return patch ? { ...p, ...patch } : p;
  });
  const pinned = PINNED_BY_ROLE[role];
  if (!pinned || pinned.length === 0) return overrideApplied;
  const head: PersonInfo[] = [];
  const rest: PersonInfo[] = [];
  for (const p of overrideApplied) {
    if (pinned.includes(p.name) && !head.some((h) => h.name === p.name)) head.push(p);
    else if (!pinned.includes(p.name)) rest.push(p);
  }
  head.sort((a, b) => pinned.indexOf(a.name) - pinned.indexOf(b.name));
  return [...head, ...rest];
}

function hisUserToPerson(u: HisUser): PersonInfo {
  return {
    id: u.id,
    name: u.realName,
    title: u.title || '',
    department: u.department || '',
  };
}

function fetchRoleUsersCached(role: HisUserRole): Promise<PersonInfo[]> {
  const now = Date.now();
  const cached = _userCache.get(role);
  const expiry = _userExpiry.get(role) ?? 0;
  const pending = _userPromises.get(role);
  if (cached && now < expiry && pending) return pending;
  if (pending && now < expiry) return pending;

  const promise = listUsers({ role })
    .then((res) => {
      const items = (res.items || []).filter((u: HisUser) => u.isActive !== false);
      const result = applyPinnedAndOverrides(role, items.map(hisUserToPerson));
      _userCache.set(role, result);
      _userExpiry.set(role, Date.now() + CACHE_TTL);
      return result;
    })
    .catch((err) => {
      _userPromises.delete(role);
      _userCache.delete(role);
      throw err;
    });
  _userPromises.set(role, promise);
  return promise;
}

export function useRoleUsers({ role, departmentFilter }: UseRoleUsersOptions) {
  const [baseUsers, setBaseUsers] = useState<PersonInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const loadedRef = useRef(false);

  const users = useMemo(() => {
    if (!departmentFilter) return baseUsers;
    return baseUsers.filter((u: PersonInfo) =>
      u.department.includes(departmentFilter),
    );
  }, [baseUsers, departmentFilter]);

  useEffect(() => {
    let cancelled = false;
    const cached = _userCache.get(role);
    const expiry = _userExpiry.get(role) ?? 0;
    if (cached && !loadedRef.current) {
      setBaseUsers(cached);
      setLoading(false);
      loadedRef.current = true;
      if (Date.now() >= expiry) {
        fetchRoleUsersCached(role)
          .then((fresh) => {
            if (cancelled) return;
            setBaseUsers(fresh);
          })
          .catch(() => {});
      }
      return () => { cancelled = true; };
    }
    setLoading(true);
    fetchRoleUsersCached(role)
      .then((result) => {
        if (cancelled) return;
        setBaseUsers(result);
        loadedRef.current = true;
      })
      .catch(() => {
        if (cancelled) return;
        setBaseUsers([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [role]);

  return { users, loading };
}
