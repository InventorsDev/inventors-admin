import { useCallback, useEffect, useState } from 'react';
import Layout from '@/layouts/main';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { profileFromUser } from '@/utils/approvals';

const LINK_ICONS = {
	LinkedIn: 'mdi:linkedin',
	GitHub: 'mdi:github',
	Website: 'mdi:web',
	'X (Twitter)': 'mdi:twitter',
	Facebook: 'mdi:facebook',
	Behance: 'mdi:behance',
};

const Empty = () => <span className="text-gray-400">Not added</span>;

// The logged-in user's profile, from GET /api/user (-> GET /api/v1/users/me).
export default function ProfilePage() {
	const [state, setState] = useState({ loading: true, error: '', user: null });

	const load = useCallback(async () => {
		setState((s) => ({ ...s, loading: true, error: '' }));
		try {
			const res = await fetch('/api/user');
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || 'Could not load your profile');
			setState({ loading: false, error: '', user: profileFromUser(data) });
		} catch (err) {
			setState({ loading: false, error: err.message, user: null });
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	if (state.loading) {
		return <p className="text-sm text-gray-500">Loading your profile...</p>;
	}
	if (state.error) {
		return (
			<p className="text-sm text-red-600" role="alert">
				{state.error}{' '}
				<button className="underline" onClick={load}>
					Retry
				</button>
			</p>
		);
	}

	const user = state.user;
	const headline = [user.jobTitle, user.company].filter(Boolean).join(' @ ');
	const experience =
		user.yearsOfExperience != null && user.yearsOfExperience !== ''
			? `${user.yearsOfExperience} year${Number(user.yearsOfExperience) === 1 ? '' : 's'}`
			: null;

	return (
		<div className="space-y-8">
			{/* Top section: Basic Info */}
			<div className="flex flex-col md:flex-row gap-6 items-start">
				<Image
					src={user.photo || '/images/profile-image.png'}
					alt="Profile picture"
					width={140}
					height={140}
					className="rounded-full w-[140px] h-[140px] object-cover"
					unoptimized={Boolean(user.photo)}
				/>
				<div className="space-y-1">
					<h1 className="text-2xl font-bold">{user.name || 'Your profile'}</h1>
					{user.roles.length > 0 && (
						<div className="flex gap-2">
							{user.roles.map((role) => (
								<span
									key={role}
									className="text-xs uppercase tracking-wide bg-mintGreen text-primaryGreen px-2 py-0.5 rounded-full"
								>
									{role.toLowerCase()}
								</span>
							))}
						</div>
					)}
					{headline && <p className="text-sm text-gray-500">{headline}</p>}
					{user.location && <p className="text-sm text-gray-500">{user.location}</p>}
					{user.phone && <p className="text-sm text-gray-500">{user.phone}</p>}
					<p className="text-sm text-gray-500">{user.email}</p>
				</div>
			</div>

			{/* Short bio */}
			<div>
				<h2 className="font-semibold text-lg mb-1">Short Bio</h2>
				<p className="text-sm text-gray-700">{user.summary || <Empty />}</p>
			</div>

			{/* Professional Info */}
			<div>
				<h2 className="font-semibold text-lg mb-2">Professional Information</h2>
				<div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
					<p>
						<strong>Years of Experience:</strong> {experience || <Empty />}
					</p>
					<p>
						<strong>School:</strong> {user.school || <Empty />}
					</p>
					<p>
						<strong>Primary Skill:</strong> {user.primarySkill || <Empty />}
					</p>
					<p>
						<strong>Secondary Skill:</strong> {user.secondarySkill || <Empty />}
					</p>
					<p>
						<strong>Areas of Interest:</strong>{' '}
						{user.interestAreas.length ? user.interestAreas.join(', ') : <Empty />}
					</p>
				</div>
			</div>

			{/* Technologies */}
			<div>
				<h2 className="font-semibold text-lg mb-2">Technologies / Tools</h2>
				{user.technologies.length ? (
					<div className="flex flex-wrap gap-2 text-sm">
						{user.technologies.map((tech) => (
							<span key={tech} className="bg-green-100 text-gray-700 px-3 py-1 rounded-xl">
								{tech}
							</span>
						))}
					</div>
				) : (
					<p className="text-sm">
						<Empty />
					</p>
				)}
			</div>

			{/* Contact / Social Links */}
			<div>
				<h2 className="font-semibold text-lg mb-2">Social & Contact Links</h2>
				{user.links.length ? (
					<div className="flex flex-wrap gap-4 text-gray-600 text-xl">
						{user.links.map(([label, url]) => (
							<a
								key={label}
								href={url}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={label}
								title={label}
							>
								<Icon icon={LINK_ICONS[label] ?? 'mdi:link'} />
							</a>
						))}
					</div>
				) : (
					<p className="text-sm">
						<Empty />
					</p>
				)}
			</div>

			{/* Edit button */}
			<div className="pt-4">
				<Link
					href="/profile/edit"
					className="inline-block bg-primaryGreen text-white px-6 py-2 rounded-md text-sm font-medium"
				>
					Edit Profile
				</Link>
			</div>
		</div>
	);
}

ProfilePage.getLayout = function getLayout(page) {
	return <Layout title="My Profile">{page}</Layout>;
};
