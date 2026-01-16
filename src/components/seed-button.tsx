'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { useFirestore } from '@/firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Employee, LeaveRequest } from '@/lib/types';

const employees: Omit<Employee, 'id'>[] = [
  { name: 'Alice Johnson', email: 'alice.j@example.com', department: 'Engineering', jobTitle: 'Senior Developer', avatar: 'https://i.pravatar.cc/150?u=EMP001', status: 'Clocked Out', lastActionTime: '05:30 PM' },
  { name: 'Bob Williams', email: 'bob.w@example.com', department: 'Product', jobTitle: 'Product Manager', avatar: 'https://i.pravatar.cc/150?u=EMP002', status: 'Clocked Out', lastActionTime: '05:45 PM' },
  { name: 'Charlie Brown', email: 'charlie.b@example.com', department: 'Design', jobTitle: 'UI/UX Designer', avatar: 'https://i.pravatar.cc/150?u=EMP003', status: 'Clocked Out', lastActionTime: '05:30 PM' },
  { name: 'Diana Prince', email: 'diana.p@example.com', department: 'Marketing', jobTitle: 'Marketing Lead', avatar: 'https://i.pravatar.cc/150?u=EMP004', status: 'Clocked Out', lastActionTime: '06:00 PM' },
  { name: 'Ethan Hunt', email: 'ethan.h@example.com', department: 'Engineering', jobTitle: 'Junior Developer', avatar: 'https://i.pravatar.cc/150?u=EMP005', status: 'Clocked Out', lastActionTime: '05:00 PM' },
];

const leaveRequests: Omit<LeaveRequest, 'id'>[] = [
    { employeeId: 'EMP003', leaveType: 'Vacation', startDate: new Date('2024-08-05'), endDate: new Date('2024-08-09'), reason: 'Family trip.', status: 'Approved' },
    { employeeId: 'EMP004', leaveType: 'Sick Leave', startDate: new Date('2024-07-29'), endDate: new Date('2024-07-29'), reason: 'Feeling unwell.', status: 'Approved' },
    { employeeId: 'EMP001', leaveType: 'Personal', startDate: new Date('2024-08-01'), endDate: new Date('2024-08-01'), reason: 'Personal appointment.', status: 'Pending' },
    { employeeId: 'EMP005', leaveType: 'Vacation', startDate: new Date('2024-09-02'), endDate: new Date('2024-09-06'), reason: 'Annual vacation.', status: 'Pending' },
];

export function SeedButton() {
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleSeed = async () => {
    if (!firestore) return;
    setIsLoading(true);

    try {
      const batch = writeBatch(firestore);

      employees.forEach((employee, index) => {
        const id = `EMP${(index + 1).toString().padStart(3, '0')}`;
        const employeeRef = doc(firestore, 'employees', id);
        batch.set(employeeRef, { ...employee, id });
      });

      leaveRequests.forEach((request) => {
        const leaveRef = doc(collection(firestore, 'leaveRequests'));
        batch.set(leaveRef, request);
      });

      await batch.commit();
      toast({
        title: 'Database Seeded',
        description: 'Your database has been populated with sample data.',
      });
    } catch (error) {
      console.error('Error seeding database:', error);
      toast({
        title: 'Seeding Failed',
        description: 'Could not seed the database. Check console for errors.',
        variant: 'destructive',
      });
    }

    setIsLoading(false);
  };

  return (
    <Button onClick={handleSeed} disabled={isLoading}>
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Seed Database
    </Button>
  );
}

// Helper to get a collection ref - writeBatch needs it.
function collection(firestore: any, path: string) {
    const { collection: col } = require("firebase/firestore");
    return col(firestore, path);
}
