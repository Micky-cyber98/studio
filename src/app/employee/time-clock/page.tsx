'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, LogIn, LogOut, PlusCircle, CalendarPlus, Camera, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useFirestore } from '@/firebase';
import { collection, query, where, orderBy, limit, addDoc, doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import type { TimeEntry } from '@/lib/types';
import { startOfDay, endOfDay } from 'date-fns';

export default function TimeClockPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessionTime, setSessionTime] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const firestore = useFirestore();

  // For demonstration, we'll hard-code the employee ID.
  // In a real app, this would come from the authenticated user's session.
  const employeeId = 'EMP001';

  const timeEntriesQuery = useMemo(() => {
    if (!firestore) return null;
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());
    return query(
      collection(firestore, 'employees', employeeId, 'timeEntries'),
      where('clockIn', '>=', todayStart),
      where('clockIn', '<=', todayEnd),
      orderBy('clockIn', 'desc')
    );
  }, [firestore]);

  const { data: timeEntries, isLoading: isLoadingEntries } = useCollection<TimeEntry>(timeEntriesQuery);

  const lastEntry = useMemo(() => timeEntries?.[0], [timeEntries]);
  const isClockedIn = useMemo(() => lastEntry?.clockOut === null, [lastEntry]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Camera API not supported');
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };
    getCameraPermission();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isClockedIn && lastEntry?.clockIn) {
      const clockInTime = (lastEntry.clockIn as any).toDate().getTime();
      setSessionTime(Math.floor((new Date().getTime() - clockInTime) / 1000));
      interval = setInterval(() => {
        setSessionTime(Math.floor((new Date().getTime() - clockInTime) / 1000));
      }, 1000);
    } else {
      setSessionTime(0);
    }
    return () => clearInterval(interval);
  }, [isClockedIn, lastEntry]);

  const handleClockToggle = async () => {
    if (!firestore) return;
    setIsProcessing(true);

    const employeeDocRef = doc(firestore, 'employees', employeeId);

    if (isClockedIn) { // Clocking Out
      if (lastEntry?.id) {
        const timeEntryDocRef = doc(firestore, 'employees', employeeId, 'timeEntries', lastEntry.id);
        await updateDoc(timeEntryDocRef, { clockOut: serverTimestamp() });
        await updateDoc(employeeDocRef, { status: 'Clocked Out', lastActionTime: format(new Date(), 'hh:mm a') });
        toast({ title: "Clocked Out", description: "Your work session has ended." });
      }
    } else { // Clocking In
      let selfieDataUrl: string | null = null;
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        selfieDataUrl = canvas.toDataURL('image/jpeg');
      }

      if (!selfieDataUrl) {
          toast({ variant: "destructive", title: "Could not capture selfie" });
          setIsProcessing(false);
          return;
      }

      const newEntry: Partial<TimeEntry> = {
        employeeId,
        clockIn: serverTimestamp() as any,
        clockOut: null,
        selfie: selfieDataUrl,
      };

      const timeEntriesColRef = collection(firestore, 'employees', employeeId, 'timeEntries');
      await addDoc(timeEntriesColRef, newEntry);
      await updateDoc(employeeDocRef, { status: 'Clocked In', lastActionTime: format(new Date(), 'hh:mm a') });
      toast({ title: "Clocked In", description: "Your work session has started." });
    }
    setIsProcessing(false);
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
      
      {!isClockedIn && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Camera /> Selfie Capture</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
              <canvas ref={canvasRef} className="hidden" />
              {hasCameraPermission === undefined && <p className="text-muted-foreground">Initializing camera...</p>}
            </div>
            {hasCameraPermission === false && (
              <Alert variant="destructive" className="mt-4">
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>Please allow camera access to clock in.</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Button onClick={handleClockToggle} className="w-full h-16 text-xl" disabled={(!isClockedIn && hasCameraPermission !== true) || isProcessing || isLoadingEntries}>
            {isProcessing ? <Loader2 className="mr-2 animate-spin" /> : (isClockedIn ? <><LogOut className="mr-2" /> Clock Out</> : <><LogIn className="mr-2" /> Clock In</>)}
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
          <Link href="/employee/leave"><CalendarPlus className="mr-2 h-4 w-4"/> Request Leave</Link>
        </Button>
        <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4"/> Add Manual Entry</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Clock /> Today's Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Selfie</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingEntries ? (
                 <TableRow><TableCell colSpan={4} className="text-center">Loading entries...</TableCell></TableRow>
              ) : timeEntries && timeEntries.length > 0 ? timeEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {entry.selfie && <Image src={entry.selfie} alt={`Selfie`} width={40} height={40} className="rounded-full aspect-square object-cover" />}
                  </TableCell>
                  <TableCell>{format((entry.clockIn as any).toDate(), 'hh:mm a')}</TableCell>
                  <TableCell>{entry.clockOut ? format((entry.clockOut as any).toDate(), 'hh:mm a') : '...'}</TableCell>
                  <TableCell>
                    {entry.clockOut ? formatDuration(Math.floor(((entry.clockOut as any).toDate().getTime() - (entry.clockIn as any).toDate().getTime()) / 1000)) : '...'}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No entries for today.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
