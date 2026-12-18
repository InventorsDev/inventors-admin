import { useState } from 'react';
import Layout from '@/layouts/main';
import Button from '@/components/Button';
import { Icon } from '@iconify/react';
import Toast from '@/components/ui/Toast';
import { LEAD_POSITIONS, SCHOOLS } from '@/utils/schools';

export default function InviteLeadPage() {
	const [email, setEmail] = useState('');
	const [school, setSchool] = useState('');
	const [position, setPosition] = useState('');
	const [loading, setLoading] = useState(false);
	const [toast, setToast] = useState(null);

	const canSubmit = email && school && position && !loading;

	const handleInvite = async () => {
		setLoading(true);
		setToast(null);

		try {
			const res = await fetch('/api/invite-lead', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, school, position }),
			});

			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || 'Something went wrong');

			setToast({ message: data.message, type: 'success' });
			setEmail('');
		} catch (err) {
			setToast({
				message: err.message || 'Failed to send invite.',
				type: 'error',
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="bg-[var(--mint-green)] w-full min-h-[65vh] flex items-center">
			<div className="bg-white p-6 my-auto min-w-[340px] md:min-w-[400px] rounded-xl max-w-xl mx-auto relative">
				<h1 className="text-2xl font-semibold mb-4">Invite a New Lead</h1>

				<fieldset className="mb-4">
					<legend className="block text-sm mb-2">School</legend>
					<div className="grid grid-cols-2 gap-3">
						{SCHOOLS.map((s) => (
							<label
								key={s.key}
								className={`flex items-center gap-2 border rounded-lg px-3 py-3 cursor-pointer text-sm transition-colors ${
									school === s.key
										? 'border-primaryGreen bg-mintGreen text-primaryGreen'
										: 'border-[#D0D5DD]'
								}`}
							>
								<input
									type="radio"
									name="school"
									value={s.key}
									checked={school === s.key}
									onChange={() => setSchool(s.key)}
									className="accent-[#00B598]"
								/>
								{s.label}
							</label>
						))}
					</div>
				</fieldset>

				<label htmlFor="position" className="block text-sm mb-2">
					Lead Position
				</label>
				<select
					id="position"
					className="form-input w-full mb-4"
					value={position}
					onChange={(e) => setPosition(e.target.value)}
				>
					<option value="">Select a position</option>
					{LEAD_POSITIONS.map((p) => (
						<option key={p.value} value={p.value}>
							{p.label}
						</option>
					))}
				</select>

				<label htmlFor="email" className="block text-sm mb-2">
					Lead&apos;s Email Address
				</label>
				<input
					id="email"
					type="email"
					className="form-input w-full mb-4"
					placeholder="lead@example.com"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
				/>

				<Button
					primaryButton
					buttonProps={{ onClick: handleInvite, disabled: !canSubmit }}
					className="flex items-center gap-2 disabled:opacity-60"
				>
					{loading ? (
						<>
							<Icon icon="eos-icons:loading" className="animate-spin" />
							Sending...
						</>
					) : (
						<>
							<Icon icon="mdi:email-send-outline" />
							Send Invite
						</>
					)}
				</Button>

				{toast && (
					<Toast
						message={toast.message}
						type={toast.type}
						onClose={() => setToast(null)}
					/>
				)}
			</div>
		</div>
	);
}

InviteLeadPage.getLayout = function getLayout(page) {
	return (
		<Layout title="Invite Lead" showBackButton>
			{page}
		</Layout>
	);
};
