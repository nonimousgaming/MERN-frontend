import type { ActivityType } from '../types/activityType';
import type { Activity } from '../types/activity';

export const ACTIVITY_TYPES_STORAGE_KEY = 'activity_types_v1';

export function readStoredActivityTypes(): ActivityType[] | null {
  try {
    const raw = localStorage.getItem(ACTIVITY_TYPES_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed as ActivityType[];
  } catch {
    return null;
  }
}

export function writeStoredActivityTypes(types: ActivityType[]): void {
  try {
    localStorage.setItem(ACTIVITY_TYPES_STORAGE_KEY, JSON.stringify(types));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export function getActivityTypeId(type: Activity['type']): string {
  if (typeof type === 'string') return type;
  if (typeof type === 'object' && type !== null && '_id' in type) {
    return type._id;
  }
  return '';
}

export function getActivityTypeNameById(
  type: Activity['type'],
  types: readonly ActivityType[] = readStoredActivityTypes() ?? []
): string {
  const typeId = getActivityTypeId(type);
  if (!typeId) return 'Uncategorized';

  const matched = types.find((item) => item._id === typeId);
  return matched?.name ?? 'Uncategorized';
}