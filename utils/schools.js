// Schools a lead can be invited into. `sessionName` must match the backend's
// CreateSchoolSessionDto.name enum exactly.
export const SCHOOLS = [
	{ key: 'bells', label: 'Bells University', sessionName: 'bells university ogun state' },
	{
		key: 'oaustech',
		label: 'OAUSTECH',
		sessionName: 'olusegun agagu university of science and technology',
	},
];

// InviteLeadDto.position enum.
export const LEAD_POSITIONS = [
	{ value: 'frontend', label: 'Frontend Lead' },
	{ value: 'backend', label: 'Backend Lead' },
	{ value: 'product designer', label: 'Product Designer Lead' },
	{ value: 'ai/ml', label: 'AI/ML Lead' },
	{ value: 'cybersecurity', label: 'Cybersecurity Lead' },
	{ value: 'community director', label: 'Community Director' },
	{ value: 'data analysis', label: 'Data Analysis Lead' },
	{ value: 'dev ops', label: 'DevOps Lead' },
];

export const findSchool = (key) => SCHOOLS.find((s) => s.key === key);

// Pick the session for a school: an active one covering `now` first,
// otherwise the most recent active one.
export function pickSchoolSession(sessions, school, now = new Date()) {
	const forSchool = (Array.isArray(sessions) ? sessions : [])
		.filter((s) => s?.name?.toLowerCase() === school.sessionName)
		.filter((s) => !s.status || s.status === 'active');

	const current = forSchool.find(
		(s) => new Date(s.startsAt) <= now && now <= new Date(s.endsAt)
	);
	if (current) return current;

	return forSchool.sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt))[0] ?? null;
}
