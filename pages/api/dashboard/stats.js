// GET: platform metrics — GET /api/v2/dashboard/stats.
import { apiRoute, backend } from '@/lib/backend';

export default apiRoute({
	GET: async (req, res) => {
		const { data } = await backend(req, 'v2').get('/dashboard/stats');
		return res.status(200).json(data);
	},
});
