// Lead invitation for a new nominee (token from the email link).
// GET:  GET  /api/v1/lead-invitations/:token  -> { valid, email, position, expiresAt, requiresRegistration, ... }
// POST: { action: 'accept', profile, email, update }
//         POST /api/v1/lead-invitations/:token/accept with the registration fields
//         (firstName, lastName, password >= 8 chars, plus optional photo, phone, jobTitle, ...).
//         The account becomes ACTIVE and the nomination moves to PENDING.
//       { action: 'decline' }
//         POST /api/v1/lead-invitations/:token/decline (no body).
import axios from 'axios';
import { apiRoute, backend, V1 } from '@/lib/backend';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

const pathFor = (token) => `/lead-invitations/${encodeURIComponent(token)}`;

export default apiRoute(
	{
		GET: async (req, res) => {
			const { data } = await backend(null).get(pathFor(req.query.token));
			return res.status(200).json(data?.data ?? data);
		},

		POST: async (req, res) => {
			const path = pathFor(req.query.token);
			const { action, profile, email, update } = req.body || {};
			const api = backend(null);

			if (action === 'decline') {
				const { data } = await api.post(`${path}/decline`);
				return res.status(200).json({
					message: data?.message || 'Invitation declined successfully',
				});
			}

			if (action !== 'accept') {
				return res.status(400).json({ message: 'Unknown action' });
			}
			if (!profile?.firstName || !profile?.lastName || !profile?.password) {
				return res.status(400).json({ message: 'Missing required fields' });
			}
			if (profile.password.length < 8) {
				return res.status(400).json({ message: 'Password must be at least 8 characters.' });
			}

			const { data } = await api.post(`${path}/accept`, profile);

			// Best effort: save the fields accept doesn't take (bio, country, interests...)
			// by signing in with the new credentials.
			let profileSynced = false;
			if (email && update) {
				try {
					const login = await axios.post(`${V1}/auth/login`, {
						email,
						password: profile.password,
					});
					const accessToken = login.data?.access_token;
					if (accessToken) {
						await axios.put(`${V1}/users`, update, {
							headers: { Authorization: `Bearer ${accessToken}` },
						});
						profileSynced = true;
					}
				} catch (err) {
					console.warn('[Lead Invitation] extra fields not saved:', err.response?.data || err.message);
				}
			}

			return res.status(200).json({
				message: data?.message || 'Invitation accepted',
				profileSynced,
			});
		},
	},
	{ auth: false }
);
