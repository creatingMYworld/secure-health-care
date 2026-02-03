
export interface Patient {
    id: string;
    name: string;
    age: number;
    condition: string;
    status: 'Stable' | 'Critical' | 'Discharged' | 'Admitted';
    room: string;
    vitals: {
        heartRate: string;
        bp: string;
        temp: string;
        spo2: string;
    };
}

export interface LabRequest {
    id: string;
    patientId: string;
    patientName: string;
    testType: string;
    status: 'Pending' | 'Processing' | 'Completed';
    requestDate: string;
    result?: string;
}

export const MOCK_PATIENTS: Patient[] = [
    {
        id: 'p1',
        name: 'John Doe',
        age: 45,
        condition: 'Post-Op Recovery',
        status: 'Stable',
        room: '301-A',
        vitals: { heartRate: '72 bpm', bp: '120/80', temp: '98.6°F', spo2: '98%' }
    },
    {
        id: 'p2',
        name: 'Jane Smith',
        age: 62,
        condition: 'Pneumonia',
        status: 'Admitted',
        room: '302-B',
        vitals: { heartRate: '88 bpm', bp: '135/85', temp: '99.5°F', spo2: '94%' }
    },
    {
        id: 'p3',
        name: 'Robert Brown',
        age: 35,
        condition: 'Fracture',
        status: 'Stable',
        room: '304-A',
        vitals: { heartRate: '68 bpm', bp: '118/75', temp: '98.4°F', spo2: '99%' }
    },
    {
        id: 'p4',
        name: 'Alice Johnson',
        age: 78,
        condition: 'Cardiac Observation',
        status: 'Critical',
        room: 'ICU-1',
        vitals: { heartRate: '105 bpm', bp: '150/95', temp: '99.1°F', spo2: '92%' }
    }
];

export const MOCK_LAB_REQUESTS: LabRequest[] = [
    { id: 'l1', patientId: 'p1', patientName: 'John Doe', testType: 'Blood Panel (CBC)', status: 'Completed', requestDate: '2024-03-10', result: 'Normal' },
    { id: 'l2', patientId: 'p2', patientName: 'Jane Smith', testType: 'Chest X-Ray', status: 'Pending', requestDate: '2024-03-11' },
    { id: 'l3', patientId: 'p4', patientName: 'Alice Johnson', testType: 'Cardiac Enzymes', status: 'Processing', requestDate: '2024-03-11' },
    { id: 'l4', patientId: 'p3', patientName: 'Robert Brown', testType: 'Urinalysis', status: 'Pending', requestDate: '2024-03-11' },
];
