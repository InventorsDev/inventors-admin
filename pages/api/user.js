// GET: the signed-in user.
import { apiRoute, backend } from '@/lib/backend';

export default apiRoute({
	GET: async (req, res) => {
		try {
			const { data } = await backend(req).get('/users/me');
			return res.status(200).json(data);
		} catch (err) {
			// AuthContext treats any failure here as "signed out".
			return res.status(401).json({ message: 'Invalid token' });
		}
	},
});
