'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, Pie, PieChart, Cell } from 'recharts';

const attendanceData = [
  { month: 'Jan', present: 95, absent: 5 },
  { month: 'Feb', present: 92, absent: 8 },
  { month: 'Mar', present: 98, absent: 2 },
  { month: 'Apr', present: 90, absent: 10 },
  { month: 'May', present: 94, absent: 6 },
  { month: 'Jun', present: 96, absent: 4 },
];

const overtimeData = [
  { department: 'Engineering', hours: 120 },
  { department: 'Product', hours: 45 },
  { department: 'Design', hours: 75 },
  { department: 'Marketing', hours: 90 },
];

const leaveData = [
  { name: 'Vacation', value: 400 },
  { name: 'Sick Leave', value: 300 },
  { name: 'Personal', value: 150 },
  { name: 'Other', value: 50 },
];
const COLORS = ['#73A5FF', '#A373FF', '#FFB673', '#82ca9d'];

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports & Analytics" description="Visualize attendance trends, overtime, and more." />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Monthly attendance percentage over the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-80 w-full">
              <LineChart data={attendanceData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" />
                <YAxis unit="%" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="present" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Overtime by Department</CardTitle>
              <CardDescription>Total overtime hours logged this quarter.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-80 w-full">
                <BarChart data={overtimeData} layout="vertical">
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" dataKey="hours" />
                  <YAxis type="category" dataKey="department" width={80} tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="hours" fill="hsl(var(--primary))" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Leave Distribution</CardTitle>
              <CardDescription>Breakdown of leave types taken this year.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ChartContainer config={{}} className="h-80 w-full">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie data={leaveData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {leaveData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
