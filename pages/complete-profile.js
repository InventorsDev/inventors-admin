import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import CompleteProfileForm from '@/components/CompleteProfileForm';

// The token comes from the invitation email link:
//   /lead-invitations/:token/accept  ->  /complete-profile?token=:token
// On load it's checked with GET /lead-invitations/:token (email, position, expiry);
// on submit it's sent with POST /lead-invitations/:token/accept.
export default function CompleteProfilePage() {
	const router = useRouter();
	const { token } = router.query;
	const [state, setState] = useState({ status: 'loading', invitation: null, error: '' });

	useEffect(() => {
		if (!router.isReady) return;
		if (!token) {
			setState({ status: 'error', invitation: null, error: '' });
			return;
		}
		let cancelled = false;
		fetch(`/api/lead-invitations/${encodeURIComponent(token)}`)
			.then(async (res) => {
				const data = await res.json().catch(() => ({}));
				if (!res.ok || data.valid === false) {
					throw new Error(data.message || 'This invitation is invalid or has expired.');
				}
				if (!cancelled) setState({ status: 'ready', invitation: data, error: '' });
			})
			.catch((err) => !cancelled && setState({ status: 'error', invitation: null, error: err.message }));
		return () => {
			cancelled = true;
		};
	}, [router.isReady, token]);

	const { status, invitation, error } = state;

	return (
		<>
			<Head>
				<title>Complete Your Profile</title>
			</Head>

			<div className="min-h-screen bg-gradient-to-br from-teal-100 via-white to-green-100 flex items-center justify-center p-6">
				<div className="bg-white w-full max-w-6xl rounded-xl shadow-xl p-4 md:p-8 space-y-2">
					<h1 className="text-center text-xl py-2 font-semibold">
						Welcome! Complete Lead Profile
					</h1>

					{status === 'loading' && (
						<p className="text-center text-sm text-gray-500 py-8">Checking your invitation...</p>
					)}

					{status === 'error' && (
						<div className="text-center text-sm py-8 space-y-2" role="alert">
							<p className="text-red-600">
								{error || 'This invitation link is invalid or incomplete.'}
							</p>
							<p className="text-gray-500">
								Use the latest link from your invitation email, or ask an admin to nominate you again.
							</p>
						</div>
					)}

					{status === 'ready' && invitation.requiresRegistration === false && (
						<div className="text-center text-sm py-8 space-y-3">
							<p>You already have an account. Sign in to continue.</p>
							<Link href="/login" className="text-primaryGreen underline">
								Go to login
							</Link>
						</div>
					)}

					{status === 'ready' && invitation.requiresRegistration !== false && (
						<>
							<p className="text-center text-sm text-gray-500">
								You&apos;ve been nominated as{' '}
								<span className="font-medium text-gray-800 capitalize">
									{invitation.position} lead
								</span>
								{invitation.expiresAt && (
									<>
										{' '}
										· link expires{' '}
										{new Date(invitation.expiresAt).toLocaleString(undefined, {
											dateStyle: 'medium',
											timeStyle: 'short',
										})}
									</>
								)}
							</p>
							<CompleteProfileForm token={token} invitation={invitation} />
						</>
					)}
				</div>
			</div>
		</>
	);
}
