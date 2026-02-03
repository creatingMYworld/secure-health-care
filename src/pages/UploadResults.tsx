import React from 'react';
import { LabDashboard } from '@/components/dashboard/roles/LabDashboard';

const UploadResults: React.FC = () => {
    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Laboratory Services</h1>
            <LabDashboard />
        </div>
    );
};

export default UploadResults;
