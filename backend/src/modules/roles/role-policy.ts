// Related CRM records are deliberately grouped: deal/contact associations and search
// expose related identities. These are workspace-wide capabilities, not row scopes.
export const ROLE_AREAS = ['records', 'activities', 'catalog', 'reports', 'pipelines'] as const;
export type RoleArea = typeof ROLE_AREAS[number];
export type AccessLevel = 'none' | 'view' | 'work' | 'manage';
export type RoleAccess = Record<RoleArea, AccessLevel>;
const rank: Record<AccessLevel, number> = { none: 0, view: 1, work: 2, manage: 3 };

export function hasAccess(access: RoleAccess, area: RoleArea, minimum: AccessLevel) {
  return (rank[access[area]] ?? 0) >= rank[minimum];
}

export function validateAccess(input: unknown): RoleAccess | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const value = input as RoleAccess;
  if (Object.keys(value).length !== ROLE_AREAS.length ||
      ROLE_AREAS.some(area => typeof value[area] !== 'string' || !Object.prototype.hasOwnProperty.call(rank, value[area]))) return null;
  if (!['none', 'view'].includes(value.reports) ||
      !['none', 'view', 'manage'].includes(value.pipelines)) return null;
  if (value.activities !== 'none' && value.records === 'none') return null;
  if (value.reports !== 'none' && (value.records === 'none' || value.activities === 'none')) return null;
  if (value.pipelines !== 'none' && value.records === 'none') return null;
  return Object.fromEntries(ROLE_AREAS.map(area => [area, value[area]])) as RoleAccess;
}

// Exact controller and route metadata. Unlisted operations are denied for custom roles.
// Do not grant integration configuration, agent execution, exports through bulk APIs,
// or role administration merely because a member can edit CRM records.
type Requirement = [RoleArea, AccessLevel];
const rules = new Map<string, Requirement[]>();
const add = (controller: string, method: string, paths: string[], ...requirements: Requirement[]) => {
  for (const path of paths) rules.set(`${controller}:${method}:${path}`, requirements);
};
for (const controller of ['leads', 'companies', 'contacts', 'deals']) {
  const reads = controller === 'leads' ? ['', 'kanban', ':id', ':id/journey'] :
    controller === 'deals' ? ['', 'search', 'kanban', ':id'] : ['', 'search', ':id'];
  add(controller, 'GET', reads, ['records', 'view']);
  add(controller, 'POST', [''], ['records', 'work']);
  add(controller, controller === 'leads' || controller === 'deals' ? 'PATCH' : 'PUT', [':id'], ['records', 'work']);
  add(controller, 'DELETE', [':id'], ['records', 'manage']);
  add(controller, 'POST', [':id/restore'], ['records', 'manage']);
}
add('leads', 'POST', [':id/convert'], ['records', 'work']);
add('companies', 'GET', [':id/rollups'], ['records', 'view'], ['reports', 'view']);
for (const controller of ['companies', 'contacts', 'deals']) {
  add(controller, 'GET', [':id/notes', ':id/tasks'], ['records', 'view'], ['activities', 'view']);
}
add('deals', 'POST', [':id/companies/assign', ':id/contacts/assign'], ['records', 'work']);
add('deals', 'PUT', [':id/contacts/:contactId'], ['records', 'work']);
add('deals', 'DELETE', [':id/companies/:companyId', ':id/contacts/:contactId'], ['records', 'work']);
add('pipelines', 'GET', ['', 'search', ':id'], ['records', 'view']);
add('pipelines', 'POST', [''], ['pipelines', 'manage']);
add('pipelines', 'PUT', [':id'], ['pipelines', 'manage']);
add('pipelines', 'DELETE', [':id'], ['pipelines', 'manage']);
add('products', 'GET', ['', 'categories', ':id'], ['catalog', 'view']);
add('products', 'POST', [''], ['catalog', 'work']);
add('products', 'PATCH', [':id'], ['catalog', 'work']);
add('products', 'DELETE', [':id'], ['catalog', 'manage']);
for (const controller of ['tasks', 'notes', 'call-logs', 'nurture']) {
  add(controller, 'GET', ['', ':id'], ['activities', 'view']);
  add(controller, 'POST', [''], ['activities', 'work']);
  add(controller, 'PATCH', [':id'], ['activities', 'work']);
}
add('tasks', 'GET', ['my'], ['activities', 'view']);
add('tasks', 'PUT', [':id'], ['activities', 'work']);
for (const controller of ['tasks', 'notes', 'call-logs']) {
  add(controller, 'DELETE', [':id'], ['activities', 'manage']);
}
for (const controller of ['tasks', 'notes']) {
  add(controller, 'POST', [':id/associations'], ['activities', 'work']);
  add(controller, 'DELETE', [':id/associations/:associationId'], ['activities', 'work']);
}
add('tasks/queues', 'GET', ['', ':queueId/tasks'], ['activities', 'view']);
add('tasks/queues', 'POST', ['', ':queueId/tasks'], ['activities', 'work']);
add('tasks/queues', 'DELETE', [':queueId/tasks/:taskId'], ['activities', 'work']);
add('nurture', 'GET', ['due', 'upcoming', 'snoozed'], ['activities', 'view']);
add('nurture', 'POST', [':id/snooze', ':id/complete', ':id/exit', ':id/assign'], ['activities', 'work']);
add('calendar', 'GET', ['events', 'events/:recordType/:recordId'], ['activities', 'view']);
add('calendar', 'POST', ['events'], ['activities', 'work']);
add('calendar', 'DELETE', ['events/:id'], ['activities', 'manage']);
add('notes', 'GET', ['', ':id'], ['activities', 'view']);
add('activities', 'GET', ['timeline', 'follows/status', ''], ['activities', 'view']);
add('activities', 'POST', ['interactions', 'follows'], ['activities', 'work']);
add('activities', 'DELETE', ['follows'], ['activities', 'work']);
add('associations', 'GET', [':recordType/:recordId'], ['records', 'view']);
add('associations', 'POST', [''], ['records', 'work'], ['activities', 'work']);
add('associations', 'DELETE', [':id'], ['records', 'manage'], ['activities', 'manage']);
add('files', 'GET', [':id/signed-url'], ['activities', 'view']);
add('files', 'POST', ['', 'upload-url'], ['activities', 'work']);
add('files', 'DELETE', [':id'], ['activities', 'manage']);
add('dashboard', 'GET', ['stats','nurture-contacts','stale-deals','analytics/kpis','analytics/funnel','analytics/forecast','analytics/trends','analytics/velocity','analytics/lost-reasons','analytics/sources','analytics/territories','analytics/insights','goals','goals/summary','goals/:id'], ['reports', 'view']);
add('dashboard', 'POST', ['goals'], ['records', 'manage'], ['reports', 'view']);
add('dashboard', 'PATCH', ['goals/:id'], ['records', 'manage'], ['reports', 'view']);
add('dashboard', 'DELETE', ['goals/:id'], ['records', 'manage'], ['reports', 'view']);
add('forms', 'GET', ['', ':id', ':id/submissions'], ['records', 'view']);
add('forms', 'POST', [''], ['records', 'work']);
add('forms', 'PATCH', [':id'], ['records', 'work']);
add('forms', 'DELETE', [':id'], ['records', 'manage']);
add('custom-properties', 'GET', ['', 'records/:objectType/:recordId', 'records/:objectType/:recordId/history'], ['records', 'view']);
add('custom-properties', 'PATCH', ['records/:objectType/:recordId'], ['records', 'work']);
add('sla', 'GET', ['leads/:leadId'], ['records', 'view']);
add('currency', 'GET', ['settings','convert'], ['records', 'view']);
add('search', 'GET', ['', 'recent', 'views', 'views/:id/records'], ['records','view'], ['catalog','view'], ['activities','view']);
add('search', 'POST', ['recent/:objectType/:recordId'], ['records','view'], ['catalog','view'], ['activities','view']);
add('search', 'POST', ['views'], ['records','work'], ['catalog','view'], ['activities','view']);
add('search', 'PUT', ['views/:id'], ['records','work'], ['catalog','view'], ['activities','view']);
add('search', 'DELETE', ['views/:id'], ['records','manage'], ['catalog','view'], ['activities','view']);
add('users', 'GET', ['search'], ['records','view']);
add('notifications', 'GET', [''], ['activities','view']);
add('notifications', 'PATCH', ['read-all', ':id/read'], ['activities','view']);

const personal = new Set([
  'auth:POST:change-password', 'auth:POST:switch-organization',
  'organizations:GET:me', 'organizations:GET::id', 'organizations:PUT::id/set-default',
  'organizations:POST:', 'users:GET:me', 'roles:GET:access', 'billing:GET:current',
]);
export function customRoleAllows(access: RoleAccess | null, controller: string, method: string, path: string): boolean {
  const key = `${controller}:${method}:${path}`;
  if (personal.has(key)) return true;
  if (!access) return false;
  const requirements = rules.get(key);
  return !!requirements && requirements.every(([area, level]) => hasAccess(access, area, level));
}
