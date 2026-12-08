import { FaExclamationCircle } from 'react-icons/fa';
import { FcApproval } from 'react-icons/fc';
import { useUser } from '../contexts/UserContext';
import { useEffect, useState } from 'react';

export default function ApprovalRequiredPage() {
  const { fetchProfile, isApproved } = useUser();

  const [approved, setApproved] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      const value = await isApproved();
      setApproved(value);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchProfile]);

  useEffect(() => {
    if (approved) {
      setTimeout(() => {
        fetchProfile();
      }, 3000);
    }
  }, [approved, fetchProfile]);

  return (
    <div className='flex flex-col justify-center'>
      <h1 className='pb-5 text-center text-5xl font-bold'>Approval Required</h1>
      <h2 className='pb-5 text-center text-3xl font-bold'>
        {approved
          ? 'Your account was just approved!'
          : 'Your account is pending approval.'}
      </h2>
      <div className='flex justify-center'>
        {approved ? (
          <FcApproval className='text-[246px] text-green-500' />
        ) : (
          <FaExclamationCircle className='text-[246px] text-red-500' />
        )}
      </div>
      <div className='flex flex-col justify-center'>
        <div className='p-5 text-center text-xl text-gray-500'>
          <p>
            {approved
              ? 'You will be redirected to the homepage shortly.'
              : 'Your account is pending approval. You will be able to access the platform once your account has been approved by an administrator.'}
          </p>
        </div>
      </div>
    </div>
  );
}
