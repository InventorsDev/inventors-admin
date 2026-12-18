// Helpers shared by the invite (complete-profile) and edit-profile flows.

export const emptyProfileForm = () => ({
	basicInfo: {
		firstName: '',
		lastName: '',
		email: '',
		password: '',
		bio: '',
		country: 'Nigeria',
		phone: '',
		profileImage: '',
	},
	professionalInfo: {
		job: '',
		company: '',
		school: '',
		primarySkill: '',
		experience: 0,
		secondarySkill: '',
	},
	contactInfo: {
		linkedIn: '',
		portfolio: '',
		facebook: '',
		skillProfile: '',
		xHandle: '',
	},
});

const clean = (value) => (typeof value === 'string' ? value.trim() : value);

// Drop keys whose value is '', null, undefined or an empty array.
const compact = (obj) =>
	Object.fromEntries(
		Object.entries(obj).filter(([, v]) => {
			if (v === '' || v === null || v === undefined) return false;
			if (Array.isArray(v) && v.length === 0) return false;
			if (typeof v === 'number' && Number.isNaN(v)) return false;
			return true;
		})
	);

export function validateProfile(formData, { requirePassword }) {
	const { basicInfo, professionalInfo } = formData;
	if (!clean(basicInfo.firstName)) return { step: 1, message: 'First name is required.' };
	if (!clean(basicInfo.lastName)) return { step: 1, message: 'Last name is required.' };
	if (!clean(basicInfo.email)) return { step: 1, message: 'Email address is required.' };
	if (requirePassword && clean(basicInfo.password).length < 8) {
		return { step: 1, message: 'Password must be at least 8 characters.' };
	}
	const years = Number(professionalInfo.experience);
	if (professionalInfo.experience !== '' && (Number.isNaN(years) || years < 0)) {
		return { step: 2, message: 'Years of experience must be 0 or more.' };
	}
	return null;
}

const technologiesFrom = (professionalInfo) =>
	[professionalInfo.primarySkill, professionalInfo.secondarySkill]
		.map(clean)
		.filter(Boolean);

// Body for POST /api/v1/users/invite/complete-invite (UserInviteDto).
// `photo` must be a non-empty string; the caller supplies it.
export function buildInvitePayload(formData, { photo, deviceId, deviceToken }) {
	const { basicInfo, professionalInfo, contactInfo } = formData;
	return compact({
		firstName: clean(basicInfo.firstName),
		lastName: clean(basicInfo.lastName),
		password: clean(basicInfo.password),
		photo,
		phone: clean(basicInfo.phone),
		deviceId,
		deviceToken,
		jobTitle: clean(professionalInfo.job),
		company: clean(professionalInfo.company),
		technologies: technologiesFrom(professionalInfo),
		yearsOfExperience:
			professionalInfo.experience === '' ? undefined : Number(professionalInfo.experience),
		linkedinUrl: clean(contactInfo.linkedIn),
		githubUrl: clean(contactInfo.skillProfile),
	});
}

// Body for PUT /api/v1/users (UpdateUserDto).
export function buildUpdatePayload(formData) {
	const { basicInfo, professionalInfo, contactInfo } = formData;
	const country = clean(basicInfo.country);
	return {
		basic_info: compact({
			firstName: clean(basicInfo.firstName),
			lastName: clean(basicInfo.lastName),
			profileSummary: clean(basicInfo.bio),
			country: country ? { location: country } : undefined,
		}),
		professional_info: compact({
			jobTitle: clean(professionalInfo.job),
			company: clean(professionalInfo.company),
			school: clean(professionalInfo.school),
			yearsOfExperience:
				professionalInfo.experience === '' ? undefined : Number(professionalInfo.experience),
			primarySkill: clean(professionalInfo.primarySkill),
			secondarySkill: clean(professionalInfo.secondarySkill),
			technologies: technologiesFrom(professionalInfo),
		}),
		contact_info: compact({
			phone: clean(basicInfo.phone),
			linkedInUrl: clean(contactInfo.linkedIn),
			websiteUrl: clean(contactInfo.portfolio),
			facebookUrl: clean(contactInfo.facebook),
			twitterUrl: clean(contactInfo.xHandle),
		}),
	};
}

// Map a /users/me response back into the form shape. Field names are read
// defensively because the User schema isn't documented.
export function formFromUser(user) {
	const base = emptyProfileForm();
	if (!user) return base;
	const u = user.data ?? user;
	const basic = u.basic_info ?? u.basicInfo ?? {};
	const prof = u.professional_info ?? u.professionalInfo ?? {};
	const contact = u.contact_info ?? u.contactInfo ?? {};
	const pick = (...vals) => vals.find((v) => v !== undefined && v !== null && v !== '') ?? '';

	return {
		basicInfo: {
			...base.basicInfo,
			firstName: pick(basic.firstName, u.firstName),
			lastName: pick(basic.lastName, u.lastName),
			email: pick(u.email),
			bio: pick(basic.profileSummary, u.profileSummary),
			country: pick(basic.country?.location, basic.country, base.basicInfo.country),
			phone: String(pick(contact.phone, basic.phoneNumber, u.phone)),
			profileImage: pick(u.photo, u.profileImage),
		},
		professionalInfo: {
			...base.professionalInfo,
			job: pick(prof.jobTitle, u.jobTitle),
			company: pick(prof.company, u.company),
			school: pick(prof.school),
			primarySkill: pick(prof.primarySkill),
			secondarySkill: pick(prof.secondarySkill),
			experience: pick(prof.yearsOfExperience, u.yearsOfExperience, 0),
		},
		contactInfo: {
			...base.contactInfo,
			linkedIn: pick(contact.linkedInUrl, u.linkedinUrl),
			portfolio: pick(contact.websiteUrl),
			facebook: pick(contact.facebookUrl),
			skillProfile: pick(contact.github, u.githubUrl),
			xHandle: pick(contact.twitterUrl),
		},
	};
}

// Shrink an uploaded image to a small JPEG data URL so it fits in a JSON body.
export function imageFileToDataUrl(file, maxSize = 256, quality = 0.8) {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new window.Image();
		img.onload = () => {
			const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
			const canvas = document.createElement('canvas');
			canvas.width = Math.round(img.width * scale);
			canvas.height = Math.round(img.height * scale);
			canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
			URL.revokeObjectURL(url);
			resolve(canvas.toDataURL('image/jpeg', quality));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('Could not read the selected image.'));
		};
		img.src = url;
	});
}

export function getDeviceIds() {
	let deviceId = null;
	let deviceToken = null;
	try {
		deviceId = localStorage.getItem('deviceId');
		deviceToken = localStorage.getItem('deviceToken');
		if (!deviceId) {
			deviceId = crypto.randomUUID();
			localStorage.setItem('deviceId', deviceId);
		}
		if (!deviceToken) {
			deviceToken = crypto.randomUUID();
			localStorage.setItem('deviceToken', deviceToken);
		}
	} catch {
		deviceId = deviceId ?? crypto.randomUUID();
		deviceToken = deviceToken ?? crypto.randomUUID();
	}
	return { deviceId, deviceToken };
}
