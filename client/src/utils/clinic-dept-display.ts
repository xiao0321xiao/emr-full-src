export function getClinicDepartmentDisplay(
  department?: string,
  departments?: string[],
): string {
  if (department) return department;
  if (departments && departments.length > 0) return departments.join('、');
  return '';
}
