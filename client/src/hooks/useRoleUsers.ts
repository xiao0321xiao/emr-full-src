import { useState, useEffect } from 'react';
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

export function useRoleUsers({ role, departmentFilter }: UseRoleUsersOptions) {
  const [users, setUsers] = useState<PersonInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listUsers({ role })
      .then((res) => {
        if (cancelled) return;
        const items = (res.items || []).filter((u: HisUser) => u.isActive !== false);
        let filtered = items;
        if (departmentFilter) {
          filtered = items.filter((u: HisUser) =>
            (u.department || '').includes(departmentFilter),
          );
        }
        setUsers(
          filtered.map((u: HisUser) => ({
            id: u.id,
            name: u.realName,
            title: u.title || '',
            department: u.department || '',
          })),
        );
      })
      .catch(() => {
        if (cancelled) return;
        setUsers([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [role, departmentFilter]);

  return { users, loading };
}
