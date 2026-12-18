// POST   { type }          approve — POST   /api/v2/approvals/:id/approve
// DELETE { type, reason }  reject  — DELETE /api/v2/approvals/:id
import { apiRoute, backend } from '@/lib/backend';
import { APPROVAL_TYPES } from '@/utils/approvals';

const itemType = (type) => (APPROVAL_TYPES.includes(type) && type !== 'all' ? type : undefined);

export default apiRoute({
	POST: async (req, res) => {
		const { id } = req.query;
		const type = itemType(req.body?.type);
		const { data } = await backend(req, 'v2').post(
			`/approvals/${encodeURIComponent(id)}/approve`,
			type ? { type } : {}
		);
		return res.status(200).json(data);
	},
	DELETE: async (req, res) => {
		const { id } = req.query;
		const type = itemType(req.body?.type);
		const reason = req.body?.reason?.trim();
		const { data } = await backend(req, 'v2').delete(`/approvals/${encodeURIComponent(id)}`, {
			data: { ...(type && { type }), ...(reason && { reason }) },
		});
		return res.status(200).json(data);
	},
});
