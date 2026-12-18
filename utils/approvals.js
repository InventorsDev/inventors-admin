// Shapes from the V2 admin endpoints (see admin_dashboard_update.pdf).

export const APPROVAL_TYPES = ['all', 'blog', 'event', 'lead'];

export const APPROVAL_FILTERS = [
	{ value: 'all', label: 'All' },
	{ value: 'lead', label: 'Leads' },
	{ value: 'event', label: 'Events' },
	{ value: 'blog', label: 'Blogs' },
];

// Any missing counter falls back to 0, matching the backend's own degradation.
export function normalizeStats(data) {
	const n = (v) => (typeof v === 'number' ? v : 0);
	return {
		leads: { total: n(data?.leads?.total), pending: n(data?.leads?.pending) },
		events: { upcoming: n(data?.events?.upcoming), pending: n(data?.events?.pending) },
		blogs: { published: n(data?.blogs?.published), pending: n(data?.blogs?.pending) },
		deactivated: { total: n(data?.deactivated?.total) },
	};
}

// The docs show URLs wrapped in <...>; strip that so images load either way.
export const cleanUrl = (url) =>
	typeof url === 'string' ? url.trim().replace(/^<(.*)>$/, '$1') || null : null;

// Read a GET /users/:id response into the fields listed in section 5 of the doc.
export function profileFromUser(raw) {
	const u = raw?.data ?? raw ?? {};
	const basic = u.basicInfo ?? u.basic_info ?? {};
	const contact = u.contactInfo ?? u.contact_info ?? {};
	const prof = u.professionalInfo ?? u.professional_info ?? {};
	const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []);

	return {
		name: [basic.firstName ?? u.firstName, basic.lastName ?? u.lastName].filter(Boolean).join(' '),
		email: u.email,
		photo: cleanUrl(u.photo ?? u.profileImage),
		summary: basic.profileSummary,
		phone: basic.phoneNumber ?? contact.phone,
		location: [basic.city, basic.country?.location ?? basic.country].filter(Boolean).join(', '),
		jobTitle: prof.jobTitle,
		company: prof.company,
		school: prof.school,
		roles: list(u.role),
		status: u.status,
		yearsOfExperience: prof.yearsOfExperience,
		primarySkill: prof.primarySkill,
		secondarySkill: prof.secondarySkill,
		technologies: list(prof.technologies),
		interestAreas: list(prof.interestAreas),
		links: [
			['LinkedIn', contact.linkedInUrl],
			['Website', contact.websiteUrl],
			['GitHub', contact.github],
			['X (Twitter)', contact.twitterUrl],
			['Facebook', contact.facebookUrl],
			['Behance', contact.behnance ?? contact.behance],
		].filter(([, url]) => url),
	};
}
