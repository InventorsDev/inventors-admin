import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import ProfileWizard from '@/components/ProfileWizard';
import { EditProfileContextProvider } from '@/contexts/EditProfileContext';
import {
	buildInvitePayload,
	buildUpdatePayload,
	emptyProfileForm,
	getDeviceIds,
	imageFileToDataUrl,
	validateProfile,
} from '@/utils/profile';

const DEFAULT_AVATAR = '/images/new-inventors-form/avatar.svg';

/**
 * Nominee's account set-up + acceptance form on /complete-profile.
 * Submitting sends the token once, to POST /lead-invitations/:token/accept.
 */
export default function CompleteProfileForm({ token, invitation }) {
	const router = useRouter();
	const initialData = useMemo(() => {
		const form = emptyProfileForm();
		if (invitation?.email) form.basicInfo.email = invitation.email;
		return form;
	}, [invitation]);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (formData) => {
		setSubmitting(true);
		try {
			const image = formData.basicInfo.profileImage;
			// Always send a photo string so the account has an avatar.
			const photo =
				typeof File !== 'undefined' && image instanceof File
					? await imageFileToDataUrl(image)
					: (typeof image === 'string' && image) || `${window.location.origin}${DEFAULT_AVATAR}`;

			const res = await fetch(`/api/lead-invitations/${encodeURIComponent(token)}`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'accept',
					email: formData.basicInfo.email.trim(),
					profile: buildInvitePayload(formData, { photo, ...getDeviceIds() }),
					update: buildUpdatePayload(formData),
				}),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || 'Failed to accept invitation');

			toast.success('Invitation accepted! Redirecting to login...');
			if (!data.profileSynced) {
				toast.message('Some profile details were not saved. You can add them later from Edit Profile.');
			}
			setTimeout(() => router.push('/login'), 2000);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<EditProfileContextProvider initialData={initialData}>
			<ProfileWizard
				mode="invite"
				lockEmail={Boolean(invitation?.email)}
				submitting={submitting}
				onSubmit={handleSubmit}
				validate={(data) => validateProfile(data, { requirePassword: true })}
			/>
		</EditProfileContextProvider>
	);
}
