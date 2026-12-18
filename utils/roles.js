// The backend sends `role` as an array, e.g. ["USER"], ["LEAD"], ["ADMIN"].
const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN', 'SUPERADMIN'];

export function userRoles(user) {
	const u = user?.data ?? user;
	const role = u?.role ?? u?.roles;
	const list = Array.isArray(role) ? role : role ? [role] : [];
	return list.map((r) => String(r).toUpperCase());
}

export const isAdmin = (user) => userRoles(user).some((r) => ADMIN_ROLES.includes(r));
