'use client';

import { useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { LeaveRequest, Employee } from '@/lib/types';
import { format } from 'date-fns';

function getStatusVariant(status: LeaveRequest['status']) {
  switch (status) {
    case 'Approved':
      return 'bg-green-100 text-green-800';
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'Rejected':
      return 'bg-red-100 text-red-800';
    default:
      return 'secondary';
  }
}

export default function LeaveRequestsPage() {
  const firestore = useFirestore();

  const leaveRequestsQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'leaveRequests');
  }, [firestore]);
  const { data: leaveRequests, isLoading: isLoadingLeave } = useCollection<LeaveRequest>(leaveRequestsQuery);

  const employeesQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);

  const employeeMap = useMemo(() => {
    if (!employees) return new Map();
    return new Map(employees.map(e => [e.id, e.name]));
  }, [employees]);

  const getEmployeeName = (employeeId: string) => {
    return employeeMap.get(employeeId) || 'Unknown Employee';
  }
  
  return (
    <>
      <PageHeader title="Leave Requests" description="Review and manage employee time off requests." />
      <Card>
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(isLoadingLeave || isLoadingEmployees) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">Loading requests...</TableCell>
                </TableRow>
              )}
              {leaveRequests?.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{getEmployeeName(request.employeeId)}</TableCell>
                  <TableCell>
                    {format((request.startDate as any).toDate(), 'MMM dd, yyyy')} - {format((request.endDate as any).toDate(), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>{request.leaveType}</TableCell>
                  <TableCell className="max-w-xs truncate">{request.reason}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusVariant(request.status)}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {request.status === 'Pending' && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700">Approve</Button>
                        <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50 hover:text-red-700">Reject</Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
               {!isLoadingLeave && leaveRequests?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No leave requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
