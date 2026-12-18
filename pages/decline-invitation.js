import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import Button from '@/components/Button';

// Reached from the email's decline link:
//   /lead-invitations/:token/decline  ->  /decline-invitation?token=:token
// The token is only sent when the nominee confirms.
export default function DeclineInvitationPage() {
	const router = useRouter();
	const { token } = router.query;
	const [state, setState] = useState('idle'); // idle | sending | done | error
	const [error, setError] = useState('');

	const decline = async () => {
		setState('sending');
		setError('');
		try {
			const res = await fetch(`/api/lead-invitations/${encodeURIComponent(token)}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'decline' }),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || 'Failed to decline invitation');
			setState('done');
		} catch (err) {
			setError(err.message);
			setState('error');
		}
	};

	const missingToken = router.isReady && !token;

	return (
		<>
			<Head>
				<title>Decline Invitation</title>
			</Head>
			<div className="min-h-screen bg-gradient-to-br from-teal-100 via-white to-green-100 flex items-center justify-center p-6">
				<div className="bg-white w-full max-w-md rounded-xl shadow-xl p-8 space-y-5 text-center">
					{state === 'done' ? (
						<>
							<Icon icon="mdi:check-circle-outline" className="text-5xl text-primaryGreen mx-auto" />
							<h1 className="text-xl font-semibold">Invitation declined</h1>
							<p className="text-sm text-gray-600">
								Thanks for letting us know. You can close this page.
							</p>
						</>
					) : missingToken ? (
						<p className="text-sm text-red-600">
							This link is invalid or incomplete. Please use the link from your invitation email.
						</p>
					) : (
						<>
							<h1 className="text-xl font-semibold">Decline lead nomination?</h1>
							<p className="text-sm text-gray-600">
								If you&apos;re unavailable or not interested right now, you can decline this
								invitation. This can&apos;t be undone.
							</p>
							{error && (
								<p className="text-sm text-red-600" role="alert">
									{error}
								</p>
							)}
							<div className="flex flex-col sm:flex-row gap-3">
								<Link
									href={`/complete-profile?token=${encodeURIComponent(token ?? '')}`}
									className="flex-1 rounded-lg py-3 px-4 border border-[#D0D5DD] text-[#344054] text-sm"
								>
									Accept instead
								</Link>
								<Button
									bgRedBtn
									className="flex-1 text-sm disabled:opacity-60"
									buttonProps={{ onClick: decline, disabled: state === 'sending' || !token }}
								>
									{state === 'sending' ? 'Declining...' : 'Yes, decline'}
								</Button>
							</div>
						</>
					)}
				</div>
			</div>
		</>
	);
}
