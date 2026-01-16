'use client';

import { useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Circle, Users, Briefcase, CalendarCheck2 } from 'lucide-react';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, query, where } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { Employee, LeaveRequest } from '@/lib/types';
import { SeedButton } from '@/components/seed-button';

function getStatusColor(status: Employee['status']) {
  switch (status) {
    case 'Clocked In':
      return 'bg-green-500';
    case 'Clocked Out':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
}

export default function DashboardPage() {
  const firestore = useFirestore();

  const employeesQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);

  const leaveRequestsQuery = useMemo(() => {
    if (!firestore) return null;
    const today = new Date();
    return query(
        collection(firestore, 'leaveRequests'),
        where('status', '==', 'Approved'),
        where('startDate', '<=', today)
    );
  }, [firestore]);
  const { data: leaveRequests, isLoading: isLoadingLeave } = useCollection<LeaveRequest>(leaveRequestsQuery);

  const onLeave = useMemo(() => {
    if (!leaveRequests) return 0;
    const today = new Date().getTime();
    return leaveRequests.filter(l => {
      const endDate = (l.endDate as any).toDate().getTime();
      return endDate >= today;
    }).length;
  }, [leaveRequests]);

  const totalEmployees = employees?.length || 0;
  const onTimeToday = employees?.filter(e => e.status === 'Clocked In').length || 0;

  return (
    <>
      <PageHeader title="Dashboard" description="Welcome back, Admin!">
        <SeedButton />
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEmployees}</div>
            <p className="text-xs text-muted-foreground">Company-wide</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <CalendarCheck2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{onTimeToday}</div>
            <p className="text-xs text-muted-foreground">
              {totalEmployees > 0 ? `${Math.round((onTimeToday/totalEmployees)*100)}% of total employees` : `...`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Leave</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{onLeave}</div>
            <p className="text-xs text-muted-foreground">Currently on approved leave</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Real-time Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Action</TableHead>
                <TableHead>Department</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingEmployees && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={4} className="text-center">Loading...</TableCell>
                </TableRow>
              ))}
              {employees && employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={employee.avatar} alt={employee.name} />
                        <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={employee.status === 'Clocked In' ? 'default' : 'secondary'} className={employee.status === 'Clocked In' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      <Circle className={`mr-2 h-2 w-2 ${getStatusColor(employee.status)} rounded-full`} />
                      {employee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{employee.lastActionTime}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
