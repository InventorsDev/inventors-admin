// POST: nominate a lead candidate for the chosen school's current session.
// Flow step 1 — POST /api/v1/admin/lead-candidates { email, sessionId, position }.
import { apiRoute, backend } from '@/lib/backend';
import { findSchool, LEAD_POSITIONS, pickSchoolSession } from '@/utils/schools';

export default apiRoute({
	POST: async (req, res) => {
		const { email, school: schoolKey, position } = req.body || {};

		if (!email || !email.includes('@')) {
			return res.status(400).json({ message: 'Invalid email address' });
		}
		const school = findSchool(schoolKey);
		if (!school) {
			return res.status(400).json({ message: 'Please select a school.' });
		}
		if (!LEAD_POSITIONS.some((p) => p.value === position)) {
			return res.status(400).json({ message: 'Please select a lead position.' });
		}

		const api = backend(req);
		const { data: sessions } = await api.get('/school-sessions');
		const session = pickSchoolSession(sessions?.data ?? sessions, school);
		if (!session) {
			return res.status(404).json({
				message: `There is no active session for ${school.label}. Create a school session first.`,
			});
		}

		try {
			const { data } = await api.post('/admin/lead-candidates', {
				email: email.trim(),
				sessionId: session._id,
				position,
			});
			return res.status(201).json({
				message: `Invitation sent to ${email.trim()} for ${school.label}.`,
				candidateId: data?.candidateId,
				status: data?.status,
			});
		} catch (err) {
			if (err.response?.status === 409) {
				return res.status(409).json({ message: 'This email has already been invited.' });
			}
			throw err;
		}
	},
});
