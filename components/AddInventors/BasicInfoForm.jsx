import React, { useState } from 'react';
import ProfileInput from '../ProfileInput';
import { countries } from '@/utils/countries';
import { useEditProfile } from '@/contexts/EditProfileContext';

const BasicInfoForm = ({ mode = 'invite', lockEmail = false }) => {
    const isEdit = mode === 'edit';
    const emailLocked = isEdit || lockEmail;
    const { formData, setFormData } = useEditProfile();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            basicInfo: {
                ...prevData.basicInfo,
                [name]: value
            }
        }));
    }

    const handleDataFromProfileInput = (image) => {
        setFormData((prevData) => ({
            ...prevData,
            basicInfo: {
                ...prevData.basicInfo,
                profileImage: image
            }
        }));
    }

    return (
        <div id='basic-info-form' className=''>
            <ProfileInput sendImageUp={handleDataFromProfileInput} />

            <div className='horizontal-rule my-10'></div>

            <form onSubmit={(e) => e.preventDefault()} className='text-[14px] leading-[24px] flex flex-col gap-1 font-[400] text-[#29343D]'>
                <div className="name flex w-full gap-4 mb-4">
                    <div id="first-name-div" className='label-input'>
                        <div className='flex items-center gap-1'>
                            <label htmlFor="firstName">First Name</label>
                            <span className='text-red-500'>*</span>
                        </div>
                        <input 
                            type="name" id="firstName" placeholder="Enter your first name" name="firstName" className='form-input' required 
                            onChange={handleInputChange} value={formData.basicInfo.firstName}
                        />
                    </div>

                    <div id="last-name-div" className='label-input'>
                        <div className='flex items-center gap-1'>
                            <label htmlFor="lastName">Last Name</label>
                            <span className='text-red-500'>*</span>
                        </div>
                        <input 
                            type="name" id="lastName" name="lastName" placeholder="Enter your last name" className='form-input' required 
                            onChange={handleInputChange} value={formData.basicInfo.lastName} 
                        />
                    </div>
                </div>

                <div className="email-password flex gap-4 mb-4">
                    <div id="email-div" className='label-input'>
                        <div className='flex items-center gap-1'>
                            <label htmlFor="email">Email Address</label>
                            <span className='text-red-500'>*</span>
                        </div>
                        <input 
                            type="email" id="email" name="email" placeholder="Enter your email address" className={`form-input ${emailLocked ? 'opacity-70 cursor-not-allowed' : ''}`} required
                            onChange={handleInputChange} value={formData.basicInfo.email} readOnly={emailLocked}
                        />
                    </div>

                    {!isEdit && (
                    <div id="password-div" className='label-input'>
                        <div className='flex items-center gap-1'>
                            <label htmlFor="password">Password</label>
                            <span className='text-red-500'>*</span>
                        </div>
                        <input 
                            type="password" id="password" name="password" placeholder="Enter password" className='form-input' required 
                            onChange={handleInputChange} value={formData.basicInfo.password} minLength={8} autoComplete="new-password"
                        />
                    </div>
                    )}
                </div>

                <div className="description-country-city flex gap-4 mb-4">
                    <div id="bio-description" className='label-input'>
                        <div className='flex items-center gap-1'>
                            <label htmlFor="bio">Bio/Short Description</label>
                        </div>
                        <textarea 
                            name="bio" id="bio-description" maxLength={600} placeholder='Tell us about you' className='form-input h-[150%] resize-none' 
                            value={formData.basicInfo.bio}  onChange={handleInputChange}
                        ></textarea>
                    </div>

                    <section className='flex flex-col w-full'>
                        <div id="Phone" className='label-input mb-4'>
                            <label htmlFor="phone">Phone</label>
                            <input 
                                type="tel" name="phone" id="phone" placeholder="Enter your phone number" className='form-input' 
                                onChange={handleInputChange} value={formData.basicInfo.phone} 
                            />
                        </div>

                        <div id="country" className='label-input cursor-pointer'>
                            <label htmlFor="country">Country</label>
                            <select 
                                name="country" id="country" className='form-input text-black' 
                                onChange={handleInputChange} value={formData.basicInfo.country}
                            >
                                <option value="">-- Select a country --</option>
                                {countries.map((country) => (
                                    <option key={country} value={country} className='text-black'>{country}</option>
                                ))}
                            </select>
                        </div>
                    </section>
                </div>
            </form>
        </div>
    );
}

export default BasicInfoForm;
