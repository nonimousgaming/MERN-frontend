import type { Activity, ActivityTypeRef } from '../types/activity';

export function isPopulatedActivityType(
  type: Activity['type']
): type is ActivityTypeRef {
  return typeof type === 'object' && type !== null && 'name' in type;
}

export function getActivityTypeLabel(
  type: Activity['type'],
  typeNameById?: ReadonlyMap<string, string>
): string {
  if (isPopulatedActivityType(type)) {
    return type.name;
  }
  if (typeof type === 'string' && typeNameById?.has(type)) {
    return typeNameById.get(type)!;
  }
  return 'Uncategorized';
}