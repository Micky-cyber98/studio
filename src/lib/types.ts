export type Employee = {
  id: string;
  name: string;
  email: string;
  department: string;
  jobTitle: string;
  avatar: string;
  status: 'Clocked In' | 'Clocked Out';
  lastActionTime: string;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  duration: string | null;
};

export type LeaveRequest = {
  id: string;
  employeeId: string;
  leaveType: 'Vacation' | 'Sick Leave' | 'Personal';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
};
