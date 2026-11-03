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
      const result = items.map(hisUserToPerson);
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
