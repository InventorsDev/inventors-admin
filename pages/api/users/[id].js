// GET: full profile of a lead applicant or nominee.
// Direct applicant:    GET /api/v1/users/:id
// Candidate nomination: GET /api/v1/admin/lead-candidates/:id -> userId -> GET /api/v1/users/:userId
import { apiRoute, backend } from '@/lib/backend';

export default apiRoute({
	GET: async (req, res) => {
		const api = backend(req);
		const id = encodeURIComponent(req.query.id);

		try {
			const { data } = await api.get(`/users/${id}`);
			if (data && Object.keys(data).length) return res.status(200).json(data);
		} catch (err) {
			if (![400, 404].includes(err.response?.status)) throw err;
		}

		const { data: candidate } = await api.get(`/admin/lead-candidates/${id}`);
		const c = candidate?.data ?? candidate;
		const userId = c?.userId?._id ?? c?.userId;
		if (!userId) {
			return res.status(404).json({ message: 'No profile found for this lead.' });
		}
		const { data } = await api.get(`/users/${encodeURIComponent(userId)}`);
		return res.status(200).json(data);
	},
});
