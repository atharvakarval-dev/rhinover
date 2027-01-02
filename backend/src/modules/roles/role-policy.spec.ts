import { customRoleAllows, validateAccess, type RoleAccess } from './role-policy';

const rep: RoleAccess = { records: 'work', activities: 'work', catalog: 'view', reports: 'none', pipelines: 'none' };
const analyst: RoleAccess = { records: 'view', activities: 'view', catalog: 'view', reports: 'view', pipelines: 'none' };
const manager: RoleAccess = { records: 'manage', activities: 'manage', catalog: 'work', reports: 'view', pipelines: 'manage' };

describe('Custom role policy', () => {
  it('permits rep sales actions but denies destructive and administrative actions', () => {
    expect(customRoleAllows(rep, 'leads', 'POST', '')).toBe(true);
    expect(customRoleAllows(rep, 'deals', 'PATCH', ':id')).toBe(true);
    expect(customRoleAllows(rep, 'leads', 'DELETE', ':id')).toBe(false);
    expect(customRoleAllows(rep, 'products', 'PATCH', ':id')).toBe(false);
    expect(customRoleAllows(rep, 'pipelines', 'POST', '')).toBe(false);
    expect(customRoleAllows(rep, 'dashboard', 'GET', 'analytics/kpis')).toBe(false);
    expect(customRoleAllows(rep, 'forms', 'POST', '')).toBe(true);
    expect(customRoleAllows(rep, 'forms', 'DELETE', ':id')).toBe(false);
    expect(customRoleAllows(rep, 'dashboard', 'GET', 'goals')).toBe(false);
    expect(customRoleAllows(rep, 'dashboard', 'POST', 'goals')).toBe(false);
  });
  it('enforces read-only across direct HTTP requests, not just navigation', () => {
    expect(customRoleAllows(analyst, 'deals', 'GET', ':id')).toBe(true);
    expect(customRoleAllows(analyst, 'dashboard', 'GET', 'analytics/kpis')).toBe(true);
    expect(customRoleAllows(analyst, 'dashboard', 'GET', 'goals')).toBe(true);
    expect(customRoleAllows(analyst, 'dashboard', 'POST', 'goals')).toBe(false);
    expect(customRoleAllows(analyst, 'forms', 'GET', '')).toBe(true);
    expect(customRoleAllows(analyst, 'forms', 'POST', '')).toBe(false);
    expect(customRoleAllows(analyst, 'deals', 'PATCH', ':id')).toBe(false);
    expect(customRoleAllows(analyst, 'tasks', 'POST', '')).toBe(false);
    expect(customRoleAllows(analyst, 'search', 'POST', 'bulk/:objectType')).toBe(false);
  });
  it('allows management but never escalates to admin-only endpoints', () => {
    expect(customRoleAllows(manager, 'leads', 'DELETE', ':id')).toBe(true);
    expect(customRoleAllows(manager, 'leads', 'POST', ':id/restore')).toBe(true);
    expect(customRoleAllows(manager, 'pipelines', 'PUT', ':id')).toBe(true);
    expect(customRoleAllows(manager, 'dashboard', 'POST', 'goals')).toBe(true);
    expect(customRoleAllows(manager, 'forms', 'DELETE', ':id')).toBe(true);
    for (const [controller, method, path] of [
      ['roles','POST',''], ['users','PUT',':id'], ['agent-builder','POST','agents/:id/run'],
      ['billing','POST','create-order'], ['search','POST','bulk/:objectType'], ['telephony','POST','settings'],
      ['unknown','GET',''], ['calendar','POST','sync'],
    ]) expect(customRoleAllows(manager,controller,method,path)).toBe(false);
  });
  it('denies missing access and requires shared-data dependencies', () => {
    expect(customRoleAllows(null, 'deals', 'GET', '')).toBe(false);
    expect(customRoleAllows(null, 'roles', 'GET', 'access')).toBe(true);
    expect(validateAccess({...rep, records:'none'})).toBeNull();
    expect(validateAccess({...rep, reports:'manage'})).toBeNull();
    expect(validateAccess({...rep, activities:'none',reports:'view'})).toBeNull();
    expect(validateAccess({...rep, hidden:'manage'})).toBeNull();
    expect(validateAccess({...rep, catalog:['view']})).toBeNull();
    expect(validateAccess(rep)).toEqual(rep);
  });
});
