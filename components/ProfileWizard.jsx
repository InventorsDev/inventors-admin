import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import Button from '@/components/Button';
import BasicInfoForm from '@/components/AddInventors/BasicInfoForm';
import ProfessionalInfoForm from '@/components/AddInventors/ProfessionalInfoForm';
import ContactInfoForm from '@/components/AddInventors/ContactInfoForm';
import { useEditProfile } from '@/contexts/EditProfileContext';

const STEP_TITLES = {
	1: 'Basic Information',
	2: 'Professional Information',
	3: 'Contact Information',
};

/**
 * Three-step profile form shared by /complete-profile (invite) and /profile/edit.
 * - mode "invite": email + password are asked for, password is required.
 * - mode "edit": email is read-only, password field is hidden.
 * `validate(formData)` returns { step, message } for the first problem, or null.
 */
const ProfileWizard = ({ mode = 'edit', lockEmail = false, onSubmit, submitting = false, validate }) => {
	const { formData } = useEditProfile();
	const [step, setStep] = useState(1);
	const [errorMessage, setErrorMessage] = useState(null);

	const goToLastStep = () => setStep((s) => Math.max(1, s - 1));
	const goToNextStep = () => setStep((s) => Math.min(3, s + 1));

	const handleSubmit = async () => {
		setErrorMessage(null);

		const problem = validate?.(formData);
		if (problem) {
			setErrorMessage(problem.message);
			if (problem.step) setStep(problem.step);
			return;
		}

		try {
			await onSubmit(formData);
		} catch (error) {
			setErrorMessage(error.message || 'Failed to submit profile. Please try again.');
		}
	};

	return (
		<div id="new-inventors-form" className="w-full h-full bg-[#E7F8F5] p-4 rounded-xl">
			<div className="white-background-section w-full h-full bg-white rounded-xl py-6 pb-2 px-4 md:px-14">
				<div
					id="form-steps"
					className="text-[14px] bg-mintGreen md:mx-12 flex px-4 py-4 rounded-xl"
				>
					<div
						id="basic-info"
						className="flex flex-col gap-2 font-[400] justify-center items-center text-nowrap cursor-pointer"
						onClick={() => setStep(1)}
					>
						<div className="icon">
							<Icon icon="lets-icons:user" className="text-2xl text-white" />
						</div>
						<h3>Basic Information</h3>
					</div>

					<div className={`line ${step != 1 ? 'active-line' : ''}`}></div>
					<div
						id="personal-info"
						className="flex flex-col gap-2 font-[400] justify-center items-center text-nowrap cursor-pointer"
						onClick={() => setStep(2)}
					>
						<div className="icon">
							<Icon icon="mynaui:briefcase" className="text-2xl text-white" />
						</div>
						<h3>Professional Information</h3>
					</div>
					<div className={`line ${step == 3 ? 'active-line' : ''}`}></div>
					<div
						id="contact-info"
						className="flex flex-col gap-2 font-[400] justify-center items-center text-nowrap cursor-pointer"
						onClick={() => setStep(3)}
					>
						<div className="icon">
							<Icon icon="solar:phone-linear" className="text-2xl text-white" />
						</div>
						<h3>Contact Information</h3>
					</div>
				</div>

				<div id="new-inventor-form-content" className="mt-10 mb-4 md:mx-12">
					<header className="flex justify-between items-center mb-5">
						<h3 className="text-[#3C3C3C] text-[18px] leading-[32px] font-extrabold">
							{STEP_TITLES[step]}
						</h3>

						<div id="nav" className="flex gap-5">
							<Button
								className="flex items-center gap-3"
								buttonProps={{
									onClick: goToLastStep,
									id: 'previous',
									type: 'button',
									disabled: step === 1 || submitting,
								}}
							>
								<Icon icon="mynaui:arrow-left" className="text-2xl" />
								Previous
							</Button>

							{step != 3 ? (
								<Button
									primaryButton
									className="flex items-center gap-3"
									buttonProps={{ onClick: goToNextStep, id: 'next', type: 'button' }}
								>
									Next
									<Icon icon="mynaui:arrow-right" className="text-2xl" />
								</Button>
							) : (
								<Button
									primaryButton
									className="flex items-center gap-3 disabled:opacity-60"
									buttonProps={{
										onClick: handleSubmit,
										id: 'submit',
										type: 'button',
										disabled: submitting,
									}}
								>
									{submitting ? (
										<>
											<Icon icon="eos-icons:loading" className="text-xl" />
											Submitting...
										</>
									) : (
										'Submit'
									)}
								</Button>
							)}
						</div>
					</header>

					{errorMessage && (
						<p className="text-red-500 text-sm mb-4" role="alert">
							{errorMessage}
						</p>
					)}

					{step === 1 && <BasicInfoForm mode={mode} lockEmail={lockEmail} />}
					{step === 2 && <ProfessionalInfoForm />}
					{step === 3 && <ContactInfoForm />}
				</div>
			</div>
		</div>
	);
};

export default ProfileWizard;
