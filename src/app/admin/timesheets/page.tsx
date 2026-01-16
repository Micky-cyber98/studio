'use client';

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wand2, Loader2 } from 'lucide-react';
import { generateTimesheetAction } from './actions';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { useCollection } from '@/firebase/firestore/use-collection';
import type { Employee } from '@/lib/types';
import { collection } from 'firebase/firestore';

export default function TimesheetsPage() {
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTimesheet, setGeneratedTimesheet] = useState<string | null>(null);
  const { toast } = useToast();
  const firestore = useFirestore();

  const employeesQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection<Employee>(employeesQuery);

  const handleGenerate = async () => {
    if (!selectedEmployee) {
      toast({
        title: "No employee selected",
        description: "Please select an employee to generate a timesheet.",
        variant: "destructive",
      });
      return;
    }
    
    setIsGenerating(true);
    setGeneratedTimesheet(null);

    const result = await generateTimesheetAction({ employeeId: selectedEmployee });

    if (result.error) {
      toast({
        title: "Generation Failed",
        description: result.error,
        variant: "destructive",
      });
    } else if (result.data) {
       try {
        const parsedJson = JSON.parse(result.data.timesheetData);
        setGeneratedTimesheet(JSON.stringify(parsedJson, null, 2));
      } catch (error) {
        setGeneratedTimesheet("AI returned invalid JSON.");
        toast({
          title: "Parsing Error",
          description: "The AI returned data that could not be parsed as valid JSON.",
          variant: "destructive",
        });
      }
    }
    
    setIsGenerating(false);
  };
  
  const selectedEmployeeData = employees?.find(e => e.id === selectedEmployee);

  return (
    <>
      <PageHeader title="AI Timesheet Generator" description="Generate employee timesheets using AI based on clock-in/out data." />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label htmlFor="employee" className="block text-sm font-medium text-gray-700 mb-1">
                  Select Employee
                </label>
                <Select onValueChange={setSelectedEmployee} value={selectedEmployee} disabled={isLoadingEmployees}>
                  <SelectTrigger id="employee">
                    <SelectValue placeholder={isLoadingEmployees ? "Loading..." : "Select an employee"} />
                  </SelectTrigger>
                  <SelectContent>
                    {employees?.map(employee => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleGenerate} disabled={isGenerating || !selectedEmployee} className="w-full">
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate with AI
              </Button>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card className="min-h-[300px]">
            <CardHeader>
              <CardTitle>Generated Timesheet</CardTitle>
              <CardDescription>Review the AI-generated timesheet below. You can copy and finalize it.</CardDescription>
            </CardHeader>
            <CardContent>
              {isGenerating && (
                <div className="flex flex-col items-center justify-center h-48">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="mt-2 text-muted-foreground">Generating timesheet for {selectedEmployeeData?.name}...</p>
                </div>
              )}
              {generatedTimesheet && (
                <pre className="p-4 bg-secondary rounded-md text-sm overflow-x-auto">
                  <code>
                    {generatedTimesheet}
                  </code>
                </pre>
              )}
               {!isGenerating && !generatedTimesheet && (
                <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Select an employee and click "Generate with AI".</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
