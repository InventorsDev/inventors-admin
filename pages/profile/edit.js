import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import Layout from '@/layouts/main';
import ProfileWizard from '@/components/ProfileWizard';
import { EditProfileContextProvider } from '@/contexts/EditProfileContext';
import { useAuth } from '@/contexts/AuthContext';
import {
	buildUpdatePayload,
	formFromUser,
	imageFileToDataUrl,
	validateProfile,
} from '@/utils/profile';

const EditProfilePage = () => {
	const router = useRouter();
	const { user } = useAuth();
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (formData) => {
		setSubmitting(true);
		try {
			const image = formData.basicInfo.profileImage;
			const photo =
				typeof File !== 'undefined' && image instanceof File
					? await imageFileToDataUrl(image)
					: undefined;
			const me = user?.data ?? user;

			const res = await fetch('/api/profile', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					update: buildUpdatePayload(formData),
					photo,
					userId: me?._id ?? me?.id,
				}),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || 'Failed to update profile');

			toast.success('Profile updated!');
			setTimeout(() => router.push('/profile'), 1500);
		} finally {
			setSubmitting(false);
		}
	};

	if (!user) return null;

	return (
		<EditProfileContextProvider initialData={formFromUser(user)}>
			<ProfileWizard
				mode="edit"
				submitting={submitting}
				onSubmit={handleSubmit}
				validate={(data) => validateProfile(data, { requirePassword: false })}
			/>
		</EditProfileContextProvider>
	);
};

EditProfilePage.getLayout = function getLayout(page) {
	return (
		<Layout title="Edit Profile" showBackButton>
			{page}
		</Layout>
	);
};

export default EditProfilePage;
