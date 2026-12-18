// GET ?page&limit&type: unified pending queue — GET /api/v2/approvals/pending.
import { apiRoute, backend } from '@/lib/backend';
import { APPROVAL_TYPES } from '@/utils/approvals';

export default apiRoute({
	GET: async (req, res) => {
		const page = Math.max(1, parseInt(req.query.page, 10) || 1);
		const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
		const type = APPROVAL_TYPES.includes(req.query.type) ? req.query.type : 'all';

		const { data } = await backend(req, 'v2').get('/approvals/pending', {
			params: { page, limit, type },
		});
		return res.status(200).json(data);
	},
});
