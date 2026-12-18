import React, { useState } from 'react';
import Image from 'next/image';
import Button from './Button';

import { Icon } from '@iconify/react';

/**
 * Confirm dialog for approving / rejecting a pending item.
 * `onConfirm(reason)` is called on confirm; when rejecting, `askReason` shows
 * an optional reason field (sent to the backend with the rejection).
 */
const ApprovalModal = ({
    isApproval,
    userName,
    picture,
    handleCloseApprovalModal,
    onConfirm,
    loading = false,
    askReason = false,
    subject = 'application',
}) => {
    const [reason, setReason] = useState('');
    const verb = isApproval ? 'approve' : 'decline';

    return (
        <div className='w-full fixed z-[200] p-6 flex justify-center items-center flex-col gap-4 top-0 left-0 h-full '>
            <div id="backdrop" onClick={() => !loading && handleCloseApprovalModal()} className='w-full h-full absolute backdrop-blur-md z-50 cursor-pointer top-0 left-0'></div>

            <div id="modal" role="dialog" aria-modal="true" className='rounded-3xl max-w-sm z-[200] w-fit flex flex-col items-center justify-center gap-4 bg-white p-6'>
                <Image
                    src={picture? picture: "/images/profile-image.png"}
                    width={120}
                    height={130}
                    className='rounded-full object-cover w-[120px] h-[120px]'
                    alt='Profile Image'
                    unoptimized={Boolean(picture)}
                />

                <h1 className='text-gray-700 font-bold w-fit text-center sm:text-xl'>Are you sure you want to {verb} this {subject}?</h1>
                <p className='text-sm text-gray-400 text-center'>You&apos;re about to {verb} {userName}</p>

                {!isApproval && askReason && (
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder='Reason (optional)'
                        maxLength={500}
                        className='form-input w-full h-20 resize-none text-sm'
                    />
                )}

                <div className='flex gap-2 text-sm flex-col xs:flex-row xs:text-base items-center w-full'>
                    <Button buttonProps={{
                        onClick: () => handleCloseApprovalModal(),
                        disabled: loading,
                    }} className="hover:bg-gray-200 w-full">Cancel</Button>
                    {isApproval ?
                        <Button mintGreenBtn className="w-full flex items-center justify-center gap-1 disabled:opacity-60"
                            buttonProps={{ onClick: () => onConfirm?.(), disabled: loading }}>
                            <Icon
                                icon={loading ? "eos-icons:loading" : "mdi:success-circle-outline"}
                                width={24}
                                height={24}
                            />
                            <p>{loading ? 'Approving...' : 'Yes, approve'}</p>
                        </Button>
                        :<Button bgRedBtn className="w-full justify-center flex items-center gap-1 disabled:opacity-60"
                            buttonProps={{ onClick: () => onConfirm?.(reason), disabled: loading }}>
                            <Icon
                                icon={loading ? "eos-icons:loading" : "ix:error"}
                                width={24}
                                height={24}
                            />
                            <p>{loading ? 'Declining...' : 'Yes, decline'}</p>
                        </Button>
                    }
                </div>
            </div>
        </div>
    );
}

export default ApprovalModal;
