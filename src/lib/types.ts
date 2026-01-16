import { Timestamp } from 'firebase/firestore';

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
  startDate: Date | Timestamp;
  endDate: Date | Timestamp;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
};

export type TimeEntry = {
  id: string;
  employeeId: string;
  clockIn: Date | Timestamp;
  clockOut: Date | Timestamp | null;
  selfie: string | null;
}
