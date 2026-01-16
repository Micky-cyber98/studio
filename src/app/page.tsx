import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShieldCheck, User } from 'lucide-react';
import { Logo } from '@/components/icons/logo';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="flex flex-col items-center text-center mb-12">
        <Logo className="w-24 h-24 mb-4 text-primary" />
        <h1 className="text-5xl font-bold font-headline text-gray-800 dark:text-white">
          TimeWise HR
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">
          A Modern HRMS for Time & Attendance
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <ShieldCheck className="text-primary" />
              Admin Console
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Manage employees, review attendance, and generate reports.
            </p>
            <Button asChild className="w-full">
              <Link href="/admin/dashboard">
                Go to Admin <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <User className="text-accent" />
              Employee App
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Clock in/out, view your timesheet, and request leave.
            </p>
            <Button asChild variant="secondary" className="w-full bg-accent/20 text-accent-foreground hover:bg-accent/30">
              <Link href="/employee/time-clock">
                Open App <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
      <footer className="mt-16 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} TimeWise HR. All Rights Reserved.</p>
      </footer>
    </main>
  );
}
