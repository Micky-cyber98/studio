'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, LogIn, LogOut, PlusCircle, CalendarPlus } from 'lucide-react';
import { format } from 'date-fns';

type TimeEntry = {
  clockIn: Date;
  clockOut: Date | null;
};

export default function TimeClockPage() {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessionTime, setSessionTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isClockedIn) {
      const currentEntry = timeEntries[timeEntries.length - 1];
      if (currentEntry) {
        setSessionTime(Math.floor((new Date().getTime() - currentEntry.clockIn.getTime()) / 1000));
        interval = setInterval(() => {
          setSessionTime(Math.floor((new Date().getTime() - currentEntry.clockIn.getTime()) / 1000));
        }, 1000);
      }
    }
    return () => clearInterval(interval);
  }, [isClockedIn, timeEntries]);

  const handleClockToggle = () => {
    if (isClockedIn) {
      const updatedEntries = [...timeEntries];
      updatedEntries[updatedEntries.length - 1].clockOut = new Date();
      setTimeEntries(updatedEntries);
    } else {
      setTimeEntries([...timeEntries, { clockIn: new Date(), clockOut: null }]);
    }
    setIsClockedIn(!isClockedIn);
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="max-w-md mx-auto">
      <Card className="mb-6 bg-primary text-primary-foreground">
        <CardContent className="pt-6 text-center">
          <p className="text-lg">{format(currentTime, 'eeee, MMMM dd')}</p>
          <p className="text-5xl font-bold font-headline tracking-tighter">{format(currentTime, 'hh:mm:ss a')}</p>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Button onClick={handleClockToggle} className="w-full h-16 text-xl">
            {isClockedIn ? <><LogOut className="mr-2" /> Clock Out</> : <><LogIn className="mr-2" /> Clock In</>}
          </Button>
          {isClockedIn && (
            <div className="mt-4 text-center">
              <p className="text-muted-foreground">Current session duration</p>
              <p className="text-3xl font-bold font-headline">{formatDuration(sessionTime)}</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Button variant="outline" asChild>
            <Link href="/employee/leave">
                <CalendarPlus className="mr-2 h-4 w-4"/> Request Leave
            </Link>
        </Button>
        <Button variant="outline">
          <PlusCircle className="mr-2 h-4 w-4"/> Add Manual Entry
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Clock /> Today's Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeEntries.length > 0 ? timeEntries.map((entry, index) => (
                <TableRow key={index}>
                  <TableCell>{format(entry.clockIn, 'hh:mm a')}</TableCell>
                  <TableCell>{entry.clockOut ? format(entry.clockOut, 'hh:mm a') : '...'}</TableCell>
                  <TableCell>
                    {entry.clockOut
                      ? formatDuration(Math.floor((entry.clockOut.getTime() - entry.clockIn.getTime()) / 1000))
                      : '...'}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">No entries for today.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
