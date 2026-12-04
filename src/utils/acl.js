export const ROLES = {
  PUBLIC: 'PUBLIC',
  GUEST: 'GUEST',
  RECEPTIONIST: 'RECEPTIONIST',
  ADMIN: 'ADMIN',
};

export const PERMISSIONS = {
  VIEW_PUBLIC: 'VIEW_PUBLIC',
  BOOK_ROOM: 'BOOK_ROOM',
  STAFF_DESK: 'STAFF_DESK',
  ADMIN_DASHBOARD: 'ADMIN_DASHBOARD',
  MANAGE_USERS: 'MANAGE_USERS',
  VIEW_CASHFLOW: 'VIEW_CASHFLOW',
  VIEW_AUDIT: 'VIEW_AUDIT',
};

const ROLE_ACL = {
  PUBLIC: [PERMISSIONS.VIEW_PUBLIC],
  GUEST: [PERMISSIONS.VIEW_PUBLIC, PERMISSIONS.BOOK_ROOM],
  RECEPTIONIST: [
    PERMISSIONS.VIEW_PUBLIC,
    PERMISSIONS.BOOK_ROOM,
    PERMISSIONS.STAFF_DESK,
  ],
  ADMIN: [
    PERMISSIONS.VIEW_PUBLIC,
    PERMISSIONS.BOOK_ROOM,
    PERMISSIONS.STAFF_DESK,
    PERMISSIONS.ADMIN_DASHBOARD,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_CASHFLOW,
    PERMISSIONS.VIEW_AUDIT,
  ],
};

export function getUserRole(user) {
  return user?.role ? user.role.toUpperCase() : ROLES.PUBLIC;
}

export function hasPermission(user, permission) {
  const role = getUserRole(user);
  return (ROLE_ACL[role] || ROLE_ACL.PUBLIC).includes(permission);
}

export function getAllowedNavItems(user) {
  const items = [
    { id: 'Home', icon: 'home' },
    { id: 'Resort', icon: 'spark' },
    { id: 'Hotel', icon: 'bed' },
    { id: 'Nearby', icon: 'pin' },
    { id: 'Deal', icon: 'tag' },
  ];

  if (hasPermission(user, PERMISSIONS.STAFF_DESK)) {
    items.push({ id: 'Staff', icon: 'bed' });
  }
  if (hasPermission(user, PERMISSIONS.ADMIN_DASHBOARD)) {
    items.push({ id: 'Admin', icon: 'shield' });
  }

  return items;
}
