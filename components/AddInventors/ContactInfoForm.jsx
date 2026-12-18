import React from 'react';
import { useEditProfile } from '@/contexts/EditProfileContext';

const ContactInfoForm = () => {
    const { formData, setFormData } = useEditProfile();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            contactInfo: {
                ...prevData.contactInfo,
                [name]: value
            }
        }));
    }

    return (
        <div id='ContactInfoForm' className='flex w-full gap-6 mt-4'>
            <section id='section-1' className='flex flex-col w-full gap-4 mb-4'>
                <div id='inkedIn-div' className='label-input'>
                    <label htmlFor="linkedIn" className='text-[#29343D] text-sm'>LinkedIn Profile</label>
                    <input 
                        type="text" name="linkedIn" id="linkedIn" placeholder='Enter URL' className='form-input' 
                        onChange={handleInputChange} value={formData.contactInfo.linkedIn} 
                    />
                </div>

                <div id="portfolio" className='label-input'>
                    <label htmlFor="Portfolio">Personal Website / Portfolio</label>
                    <input 
                        type="text" name="portfolio" id="portfolio" placeholder='Enter URL' className='form-input' 
                        onChange={handleInputChange} value={formData.contactInfo.portfolio} 
                    />
                </div>

                <div id='facebook-div' className='label-input'>
                    <label htmlFor="facebook">Facebook Handle</label>
                    <input 
                        type="text" name="facebook" id="facebook" placeholder='Enter URL' className='form-input' 
                        onChange={handleInputChange} value={formData.contactInfo.facebook} 
                    />
                </div>
            </section>

            <section id='section-2' className='flex flex-col w-full gap-4 mb-4'>
                <div id='skill-profile-div' className='label-input'>
                    <label htmlFor="skillProfile">Skill Profile (GitHub, Behance)</label>
                    <input 
                        type="text" name="skillProfile" id="skill-profile" placeholder='Enter URL' className='form-input' 
                        onChange={handleInputChange} value={formData.contactInfo.skillProfile} 
                    />
                </div>

                <div id="x-handle-div" className='label-input'>
                    <label htmlFor="xHandle">X-Handle (Twitter)</label>
                    <input 
                        type="text" name="xHandle" id="x-handle" placeholder='Enter URL' className='form-input' 
                        onChange={handleInputChange} value={formData.contactInfo.xHandle}
                    />
                </div>
            </section>
        </div>
    );
}

export default ContactInfoForm;
