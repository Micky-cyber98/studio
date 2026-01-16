'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, LogIn, LogOut, PlusCircle, CalendarPlus, Camera } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type TimeEntry = {
  clockIn: Date;
  clockOut: Date | null;
  selfie: string | null;
};

export default function TimeClockPage() {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessionTime, setSessionTime] = useState(0);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Camera API not supported in this browser');
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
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
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);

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
      // Clocking in
      let selfieDataUrl: string | null = null;
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
          context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
          selfieDataUrl = canvas.toDataURL('image/jpeg');
        }
      }

      if (!selfieDataUrl) {
          toast({
              variant: "destructive",
              title: "Could not capture selfie",
              description: "Please ensure your camera is not obstructed and permissions are granted.",
          });
          return;
      }
      setTimeEntries([...timeEntries, { clockIn: new Date(), clockOut: null, selfie: selfieDataUrl }]);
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
                <AlertDescription>
                  Please allow camera access in your browser to use this feature.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Button onClick={handleClockToggle} className="w-full h-16 text-xl" disabled={!isClockedIn && hasCameraPermission !== true}>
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
                <TableHead>Selfie</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Duration</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeEntries.length > 0 ? timeEntries.map((entry, index) => (
                <TableRow key={index}>
                  <TableCell>
                    {entry.selfie ? (
                      <Image src={entry.selfie} alt={`Selfie for clock-in at ${format(entry.clockIn, 'hh:mm a')}`} width={40} height={40} className="rounded-full aspect-square object-cover" />
                    ) : null}
                  </TableCell>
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
                  <TableCell colSpan={4} className="text-center text-muted-foreground">No entries for today.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
