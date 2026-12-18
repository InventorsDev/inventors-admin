// Server-side helpers for talking to the Inventors backend from API routes.
import axios from 'axios';
const cookie = require('cookie');

export const BACKEND_URL = 'https://inventor-backend.onrender.com';
export const V1 = `${BACKEND_URL}/api/v1`;
export const V2 = `${BACKEND_URL}/api/v2`;

export function getToken(req) {
	return cookie.parse(req.headers.cookie || '').token || null;
}

// axios instance for the given API version, carrying the admin's bearer token
// from the httpOnly cookie when there is one.
export function backend(req, version = 'v1') {
	const token = req ? getToken(req) : null;
	return axios.create({
		baseURL: version === 'v2' ? V2 : V1,
		headers: token ? { Authorization: `Bearer ${token}` } : {},
	});
}

// Wraps a handler: enforces allowed methods and (optionally) auth, and turns
// backend errors into { message } responses with the backend's status code.
export function apiRoute(handlers, { auth = true } = {}) {
	return async function handler(req, res) {
		const fn = handlers[req.method];
		if (!fn) {
			res.setHeader('Allow', Object.keys(handlers).join(', '));
			return res.status(405).end();
		}
		if (auth && !getToken(req)) {
			return res.status(401).json({ message: 'Not authenticated' });
		}
		try {
			return await fn(req, res);
		} catch (err) {
			return sendBackendError(res, err);
		}
	};
}

export function backendMessage(err, fallback = 'Something went wrong') {
	const msg = err?.response?.data?.message;
	if (Array.isArray(msg)) return msg.join(', ');
	return msg || fallback;
}

export function sendBackendError(res, err, fallback) {
	console.error(`[API] ${err?.config?.method?.toUpperCase() ?? ''} ${err?.config?.url ?? ''}`, err?.response?.data || err?.message);
	return res.status(err?.response?.status || 500).json({ message: backendMessage(err, fallback) });
}
