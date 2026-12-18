// PUT: update the signed-in user's profile (and optionally their photo).
import { apiRoute, backend } from '@/lib/backend';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

export default apiRoute({
	PUT: async (req, res) => {
		const { update, photo, userId } = req.body || {};
		const api = backend(req);

		if (update) await api.put('/users', update);
		if (photo && userId) await api.patch('/users/profile-photo', { photo, userId });

		return res.status(200).json({ message: 'Profile updated' });
	},
});
