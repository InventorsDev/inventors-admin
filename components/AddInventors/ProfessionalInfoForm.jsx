import React from 'react';
import { useEditProfile } from '@/contexts/EditProfileContext';

const ProfessionalInfoForm = () => { 
    const { formData, setFormData } = useEditProfile();
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            professionalInfo: {
                ...prevData.professionalInfo,
                [name]: value
            }
        }));
    }
    
    const skills = [
        "Web Design",
        "Product Management",
        "Product Design",
        "Copywriting",
        "Software Developmeent",
        "Community Management",
        "AI and Machine Learning",
        "DevOps and Cloud Computing"
    ]

    const tools = ["figma", "adobeXD", "clickUp", "Photoshop"];

    return (
        <div id='professional-info' className='mt-4'>
            <form onSubmit={(e) => e.preventDefault()} className='flex flex-col gap-3'>
                <div id="job-company" className='w-full flex gap-4 mb-4'>
                    <div id="job-div" className='label-input'>
                        <label htmlFor="job">Job title</label>
                        <input 
                            type="name" id="job" name="job" placeholder='Enter job title' className='form-input' required 
                            onChange={handleInputChange} value={formData.professionalInfo.job} 
                        />
                    </div>

                    <div id="company-div" className='label-input'>
                        <label htmlFor="company">Company/Organization</label>
                        <input 
                            type="name" id="company" name="company" placeholder='Enter company name' className='form-input' required 
                            onChange={handleInputChange} value={formData.professionalInfo.company} 
                        />
                    </div>
                </div>

                <div id="experience-school" className='flex gap-4 mb-4'>
                    <div id="years-of-experience" className='label-input'>
                        <label htmlFor="experience">Years of Experience</label>
                        <input 
                            type="number" id="experience" name="experience" placeholder='Enter years of experience' className='form-input' required 
                            onChange={handleInputChange} value={formData.professionalInfo.experience} 
                        />
                    </div>

                    <div id="School / Alumni" className='label-input'>
                        <label htmlFor="school">School (Alumni)</label>
                        <input 
                            type="name" id="school" name="school" placeholder='Enter School name' className='form-input' required 
                            onChange={handleInputChange} value={formData.professionalInfo.school} 
                        />
                    </div>
                </div>

                <header className='text-[#3C3C3C] text-[18px] font-extrabold leading-[32px] mt-6 mb-4'>Skills and Interests</header>

                <div id="primary-secondary-skills" className='flex gap-4 mb-4'>
                    <div id="primary-skills-div" className='label-input'>
                        <label htmlFor="primarySkill">Primary skill</label>
                        <select name='primarySkill' id='primary-skill' className='form-input' onChange={handleInputChange} value={formData.professionalInfo.primarySkill}>
                            <option value="">select</option>
                            {skills.map((skill, index) => (
                                <option key={index} value={skill}>{skill}</option>
                            ))}
                        </select>
                    </div>

                    <div id="secondary-skills-div" className='label-input'>
                        <label htmlFor="secondarySkill">Secondary skill</label>
                        <select name='secondarySkill' id='secondary-skill' className='form-input cursor-pointer' onChange={handleInputChange} value={formData.professionalInfo.secondarySkill}>
                            <option value="">select</option>
                            {skills.map((skill, index) => (
                                <option key={index} value={skill}>{skill}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div id="tools-interest" className='flex hidden gap-4'>
                    <div id='tools-div' className='label-input'>
                        <label htmlFor="tools">Technologies/Tools Expertise</label>
                        <select name="tools" id="tools" className='form-input cursor-pointer' onChange={handleInputChange} value={formData.professionalInfo.tools}>
                            <option value=""> select</option>
                            {tools.map((tool, index) => <option key={index} value={tool}>{tool}</option>)}
                        </select>
                    </div>

                    <div id="interest" className='label-input'>
                        <label htmlFor="interest">Area of Interest (e.g Web Development, AI, Cybersecurity)</label>
                        <textarea name="interest" id="interest" maxLength={500} placeholder='Write here .. ' className='form-input h-[5rem]' onChange={handleInputChange} value={formData.professionalInfo.interest}></textarea>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default ProfessionalInfoForm;
