import React from 'react';
import { MFAVerifyForm } from '@/components/auth/MFAVerifyForm';

const MFAVerify: React.FC = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
            <MFAVerifyForm />
        </div>
    );
};

export default MFAVerify;
