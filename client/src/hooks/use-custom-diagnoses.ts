import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listCustomDiagnoses,
  createCustomDiagnosis,
  updateCustomDiagnosis,
  deleteCustomDiagnosis,
} from '@client/src/api/clinic-custom-diagnoses';
import type { CustomDiagnosis } from '@shared/api.interface';
import { lookupCustomDiagnosisNameByKeySync } from '@client/src/utils/custom-diagnosis-store';

const QUERY_KEY = ['custom-diagnoses'];

export function useCustomDiagnoses(department?: string) {
  return useQuery({
    queryKey: department ? [...QUERY_KEY, department] : QUERY_KEY,
    queryFn: () => listCustomDiagnoses(department),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCustomDiagnosisActions() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: (data: { name: string; department?: string }) =>
      createCustomDiagnosis(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    retry: false,
  });

  const update = useMutation({
    mutationFn: (data: { id: string; name: string }) =>
      updateCustomDiagnosis(data.id, { name: data.name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    retry: false,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteCustomDiagnosis(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    retry: false,
  });

  return { create, update, remove };
}

export function getCustomDiagnosisName(list: CustomDiagnosis[] | undefined, key: string): string | undefined {
  if (!list || !key) return undefined;
  if (!key.startsWith('cust:')) return undefined;
  const id = key.slice(5);
  const item = list.find((d) => d.id === id);
  return item?.name;
}

export function buildCustomNameLookup(list: CustomDiagnosis[] | undefined): (key: string) => string | undefined {
  return (key: string) =>
    getCustomDiagnosisName(list, key) || lookupCustomDiagnosisNameByKeySync(key);
}

export function customDiagnosisIdToKey(id: string): string {
  return `cust:${id}`;
}

export function customDiagnosisKeyToId(key: string): string {
  return key.replace(/^cust:/, '');
}
