import { createContext, useContext, useState } from 'react';
import { emptyProfileForm } from '@/utils/profile';

const EditContext = createContext(null);

export const EditProfileContextProvider = ({ children, initialData }) => {
	const [formData, setFormData] = useState(() => initialData ?? emptyProfileForm());

	return (
		<EditContext.Provider value={{ formData, setFormData }}>
			{children}
		</EditContext.Provider>
	);
};

export const useEditProfile = () => {
	const ctx = useContext(EditContext);
	if (!ctx) {
		throw new Error('useEditProfile must be used inside <EditProfileContextProvider>');
	}
	return ctx;
};
