import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, parseISO } from 'date-fns';
import { CalendarIcon, PlusCircle, Search, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';

// FIX 1: Simulate the utility imports (e.g., cn from '@/components/lib/utils')
const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

// =================================================================================
// 1. INTEGRATED TYPES
// =================================================================================

enum LeaveStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
    Canceled = 'Canceled',
}

enum ApprovalStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
}

interface Employee {
    id: string;
    name: string;
    role: string;
}

interface LeaveType {
    id: string;
    name: string;
    maxDays: number;
}

interface LeaveRequest {
    id: string;
    employeeId: string;
    employeeName: string;
    leaveTypeId: string;
    leaveTypeName: string;
    startDate: string; // YYYY-MM-DD
    endDate: string;   // YYYY-MM-DD
    requestedDays: number;
    reason: string;
    status: LeaveStatus;
    approvalStatus: ApprovalStatus;
    approverId?: string;
    approverName?: string;
    approvalDate?: string; // YYYY-MM-DD
}

interface LeaveBalance {
    employeeId: string;
    employeeName: string;
    leaveTypeId: string;
    leaveTypeName: string;
    totalDays: number;
    usedDays: number;
    remainingDays: number;
}

interface LeaveCalendarEvent {
    id: string;
    title: string;
    start: string; // YYYY-MM-DD
    end: string;   // YYYY-MM-DD
    allDay: boolean;
    employeeId: string;
    leaveStatus: LeaveStatus;
    leaveTypeName: string;
}

// =================================================================================
// 2. INTEGRATED MOCK DATA
// =================================================================================

const mockEmployees: Employee[] = [
    { id: 'e1', name: 'Alice Johnson', role: 'Manager' },
    { id: 'e2', name: 'Bob Smith', role: 'Developer' },
    { id: 'e3', name: 'Charlie Brown', role: 'Designer' },
];

const mockLeaveTypes: LeaveType[] = [
    { id: 'lt1', name: 'Vacation', maxDays: 15 },
    { id: 'lt2', name: 'Sick Leave', maxDays: 10 },
];

const mockLeaveRequests: LeaveRequest[] = [
    {
        id: 'lr1', employeeId: 'e2', employeeName: 'Bob Smith', leaveTypeId: 'lt1', leaveTypeName: 'Vacation',
        startDate: '2025-10-15', endDate: '2025-10-17', requestedDays: 3, reason: 'Family trip to the coast.',
        status: LeaveStatus.Pending, approvalStatus: ApprovalStatus.Pending,
    },
    {
        id: 'lr2', employeeId: 'e3', employeeName: 'Charlie Brown', leaveTypeId: 'lt2', leaveTypeName: 'Sick Leave',
        startDate: '2025-10-01', endDate: '2025-10-01', requestedDays: 1, reason: 'Flu symptoms.',
        status: LeaveStatus.Approved, approvalStatus: ApprovalStatus.Approved, approverId: 'e1', approverName: 'Alice Johnson', approvalDate: '2025-09-25',
    },
    {
        id: 'lr3', employeeId: 'e2', employeeName: 'Bob Smith', leaveTypeId: 'lt1', leaveTypeName: 'Vacation',
        startDate: '2025-11-05', endDate: '2025-11-10', requestedDays: 6, reason: 'Extended vacation.',
        status: LeaveStatus.Rejected, approvalStatus: ApprovalStatus.Rejected, approverId: 'e1', approverName: 'Alice Johnson', approvalDate: '2025-09-26',
    },
];

const mockLeaveBalances: LeaveBalance[] = [
    { employeeId: 'e2', employeeName: 'Bob Smith', leaveTypeId: 'lt1', leaveTypeName: 'Vacation', totalDays: 15, usedDays: 0, remainingDays: 15 },
    { employeeId: 'e2', employeeName: 'Bob Smith', leaveTypeId: 'lt2', leaveTypeName: 'Sick Leave', totalDays: 10, usedDays: 0, remainingDays: 10 },
    { employeeId: 'e3', employeeName: 'Charlie Brown', leaveTypeId: 'lt1', leaveTypeName: 'Vacation', totalDays: 15, usedDays: 0, remainingDays: 15 },
    { employeeId: 'e3', employeeName: 'Charlie Brown', leaveTypeId: 'lt2', leaveTypeName: 'Sick Leave', totalDays: 10, usedDays: 1, remainingDays: 9 },
];

const mockCalendarEvents: LeaveCalendarEvent[] = [
    {
        id: 'lr2', title: 'Charlie Brown - Sick Leave', start: '2025-10-01', end: '2025-10-01',
        allDay: true, employeeId: 'e3', leaveStatus: LeaveStatus.Approved, leaveTypeName: 'Sick Leave'
    }
];

// =================================================================================
// 3. MAIN COMPONENT LOGIC
// =================================================================================

const LeaveManagement: React.FC = () => {
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(mockLeaveRequests);
    const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>(mockLeaveBalances);
    const [employees] = useState<Employee[]>(mockEmployees);
    const [leaveTypes] = useState<LeaveType[]>(mockLeaveTypes);
    const [calendarEvents, setCalendarEvents] = useState<LeaveCalendarEvent[]>(mockCalendarEvents);

    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // State for filters and search
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filterStatus, setFilterStatus] = useState<LeaveStatus | 'all'>('all');
    const [filterEmployee, setFilterEmployee] = useState<string | 'all'>('all');

    // State for new/edit leave request form
    const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
    const [currentRequest, setCurrentRequest] = useState<Partial<LeaveRequest> | null>(null);

    // State for calendar view
    const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());

    const filteredLeaveRequests = leaveRequests.filter(request => {
        const matchesSearch = request.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              request.leaveTypeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              request.reason.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
        const matchesEmployee = filterEmployee === 'all' || request.employeeId === filterEmployee;
        return matchesSearch && matchesStatus && matchesEmployee;
    });

    // --- CRUD Helper: Sync Balances and Calendar ---
    const syncUpdates = (updatedRequest: LeaveRequest) => {
        
        const wasApproved = leaveRequests.find(req => req.id === updatedRequest.id)?.status === LeaveStatus.Approved;
        const isNowApproved = updatedRequest.status === LeaveStatus.Approved;

        // 1. Update Calendar Events
        if (isNowApproved) {
            setCalendarEvents(prev => {
                const newEvent: LeaveCalendarEvent = {
                    id: updatedRequest.id,
                    title: `${updatedRequest.employeeName} - ${updatedRequest.leaveTypeName}`,
                    start: updatedRequest.startDate,
                    end: updatedRequest.endDate,
                    allDay: true,
                    employeeId: updatedRequest.employeeId,
                    leaveStatus: updatedRequest.status,
                    leaveTypeName: updatedRequest.leaveTypeName,
                };
                return prev.some(event => event.id === updatedRequest.id)
                    ? prev.map(event => event.id === updatedRequest.id ? newEvent : event)
                    : [...prev, newEvent];
            });
        } else {
            // Remove from calendar if no longer approved
            setCalendarEvents(prev => prev.filter(event => event.id !== updatedRequest.id));
        }
        
        // 2. Update Leave Balances
        if (isNowApproved && !wasApproved) {
            // Subtract days only if changing FROM not-approved TO approved
            setLeaveBalances(prev => prev.map(balance => {
                if (balance.employeeId === updatedRequest.employeeId && balance.leaveTypeId === updatedRequest.leaveTypeId) {
                    return {
                        ...balance,
                        usedDays: balance.usedDays + updatedRequest.requestedDays,
                        remainingDays: balance.remainingDays - updatedRequest.requestedDays,
                    };
                }
                return balance;
            }));
        } else if (!isNowApproved && wasApproved) {
            // Restore days only if changing FROM approved TO not-approved
            setLeaveBalances(prev => prev.map(balance => {
                if (balance.employeeId === updatedRequest.employeeId && balance.leaveTypeId === updatedRequest.leaveTypeId) {
                    return {
                        ...balance,
                        usedDays: balance.usedDays - updatedRequest.requestedDays,
                        remainingDays: balance.remainingDays + updatedRequest.requestedDays,
                    };
                }
                return balance;
            }));
        }
    };

    // --- CRUD Handlers ---

    const addLeaveRequest = (newRequest: Omit<LeaveRequest, 'id' | 'status' | 'approvalStatus'>) => {
        setLoading(true);
        setError(null);
        try {
            const id = `lr${leaveRequests.length + 1}`;
            const employee = employees.find(emp => emp.id === newRequest.employeeId);
            const leaveType = leaveTypes.find(lt => lt.id === newRequest.leaveTypeId);
            if (!employee || !leaveType) throw new Error('Invalid employee or leave type');

            const newLeaveRequest: LeaveRequest = {
                ...newRequest,
                id,
                employeeName: employee.name,
                leaveTypeName: leaveType.name,
                status: LeaveStatus.Pending, 
                approvalStatus: ApprovalStatus.Pending,
            };
            setLeaveRequests(prev => [...prev, newLeaveRequest]);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
            setIsFormOpen(false);
        }
    };

    const updateLeaveRequest = (updatedRequest: LeaveRequest) => {
        setLoading(true);
        setError(null);
        try {
            setLeaveRequests(prev => {
                const updatedList = prev.map(req => (req.id === updatedRequest.id ? updatedRequest : req));
                syncUpdates(updatedRequest); 
                return updatedList;
            });
            
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
            setIsFormOpen(false);
        }
    };

    const deleteLeaveRequest = (id: string) => {
        setLoading(true);
        setError(null);
        try {
            const requestToDelete = leaveRequests.find(req => req.id === id);

            setLeaveRequests(prev => prev.filter(req => req.id !== id));
            setCalendarEvents(prev => prev.filter(event => event.id !== id));
            
            if (requestToDelete && requestToDelete.status === LeaveStatus.Approved) {
                 setLeaveBalances(prev => prev.map(balance => {
                    if (balance.employeeId === requestToDelete.employeeId && balance.leaveTypeId === requestToDelete.leaveTypeId) {
                        return {
                            ...balance,
                            usedDays: balance.usedDays - requestToDelete.requestedDays,
                            remainingDays: balance.remainingDays + requestToDelete.requestedDays,
                        };
                    }
                    return balance;
                }));
            }

        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveReject = (requestId: string, status: ApprovalStatus, approverId: string) => {
        setLoading(true);
        setError(null);
        try {
            const approver = employees.find(emp => emp.id === approverId);
            if (!approver) throw new Error('Approver not found');

            setLeaveRequests(prevRequests => {
                return prevRequests.map(req => {
                    if (req.id === requestId) {
                        const updatedReq: LeaveRequest = {
                            ...req,
                            status: status === ApprovalStatus.Approved ? LeaveStatus.Approved : LeaveStatus.Rejected,
                            approvalStatus: status,
                            approverId: approverId,
                            approverName: approver.name,
                            approvalDate: new Date().toISOString().split('T')[0],
                        };
                        syncUpdates(updatedReq); 
                        return updatedReq;
                    }
                    return req;
                });
            });

        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!currentRequest) return;
        setError(null);

        // Basic validation
        if (!currentRequest.employeeId || !currentRequest.leaveTypeId || !currentRequest.startDate || !currentRequest.endDate || !currentRequest.reason) {
            setError('Please fill in all required fields.');
            return;
        }

        const start = parseISO(currentRequest.startDate);
        const end = parseISO(currentRequest.endDate);
        if (start > end) {
            setError('End date cannot be before start date.');
            return;
        }

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const requestedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const employee = employees.find(emp => emp.id === currentRequest.employeeId);
        const leaveType = leaveTypes.find(lt => lt.id === currentRequest.leaveTypeId);

        const requestWithNames: LeaveRequest = {
             ...currentRequest as LeaveRequest, 
             requestedDays, 
             employeeName: employee?.name || 'Unknown',
             leaveTypeName: leaveType?.name || 'Unknown',
             status: currentRequest.status || LeaveStatus.Pending,
             approvalStatus: currentRequest.approvalStatus || ApprovalStatus.Pending,
             id: currentRequest.id || `lr${Date.now()}`
        };

        if (currentRequest.id) {
            updateLeaveRequest(requestWithNames);
        } else {
            addLeaveRequest(requestWithNames);
        }
        setCurrentRequest(null);
    };

    const getDayEvents = (date: Date) => {
        return calendarEvents.filter(event => {
            const start = parseISO(event.start);
            const end = parseISO(event.end);
            return date >= start && date <= end;
        });
    };

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
            <Card className="w-full max-w-6xl mx-auto shadow-lg rounded-lg">
                <CardHeader className="border-b">
                    <CardTitle className="text-3xl font-bold text-gray-800">Leave Management</CardTitle>
                    <CardDescription className="text-gray-600">Manage employee leave requests, balances, and approvals.</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                    <Tabs defaultValue="requests" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 md:w-auto md:flex mb-4">
                            <TabsTrigger value="requests" className="flex-1">Leave Requests</TabsTrigger>
                            <TabsTrigger value="balances" className="flex-1">Leave Balances</TabsTrigger>
                            <TabsTrigger value="calendar" className="flex-1">Calendar View</TabsTrigger>
                        </TabsList>

                        {/* --- Leave Requests Tab --- */}
                        <TabsContent value="requests">
                            <Card className="mb-6">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-2xl font-semibold">All Leave Requests</CardTitle>
                                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                                        <DialogTrigger asChild>
                                            <Button onClick={() => { setCurrentRequest({}); setError(null); }} className="flex items-center gap-2">
                                                <PlusCircle className="h-4 w-4" /> New Request
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[425px]">
                                            <DialogHeader>
                                                <DialogTitle>{currentRequest?.id ? 'Edit Leave Request' : 'Create New Leave Request'}</DialogTitle>
                                                <DialogDescription>
                                                    Fill in the details for the leave request.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form onSubmit={handleFormSubmit} className="grid gap-4 py-4">
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="employeeId" className="text-right">Employee</Label>
                                                    <Select onValueChange={(value) => setCurrentRequest(prev => ({ ...prev, employeeId: value }))} value={currentRequest?.employeeId || ''}>
                                                        <SelectTrigger className="col-span-3">
                                                            <SelectValue placeholder="Select an employee" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {employees.map(emp => (
                                                                <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="leaveTypeId" className="text-right">Leave Type</Label>
                                                    <Select onValueChange={(value) => setCurrentRequest(prev => ({ ...prev, leaveTypeId: value }))} value={currentRequest?.leaveTypeId || ''}>
                                                        <SelectTrigger className="col-span-3">
                                                            <SelectValue placeholder="Select leave type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {leaveTypes.map(lt => (
                                                                <SelectItem key={lt.id} value={lt.id}>{lt.name}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="startDate" className="text-right">Start Date</Label>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn(
                                                                    "col-span-3 justify-start text-left font-normal",
                                                                    !currentRequest?.startDate && "text-muted-foreground"
                                                                )}
                                                            >
                                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                                {currentRequest?.startDate ? format(parseISO(currentRequest.startDate), "PPP") : <span>Pick a date</span>}
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-auto p-0">
                                                            <Calendar
                                                                mode="single"
                                                                selected={currentRequest?.startDate ? parseISO(currentRequest.startDate) : undefined}
                                                                // FIX: Type correction for onSelect
                                                                onSelect={(date: Date | undefined) => setCurrentRequest(prev => ({ ...prev, startDate: date ? format(date, "yyyy-MM-dd") : '' }))}
                                                                initialFocus
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="endDate" className="text-right">End Date</Label>
                                                    <Popover>
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn(
                                                                    "col-span-3 justify-start text-left font-normal",
                                                                    !currentRequest?.endDate && "text-muted-foreground"
                                                                )}
                                                            >
                                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                                {currentRequest?.endDate ? format(parseISO(currentRequest.endDate), "PPP") : <span>Pick a date</span>}
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-auto p-0">
                                                            <Calendar
                                                                mode="single"
                                                                selected={currentRequest?.endDate ? parseISO(currentRequest.endDate) : undefined}
                                                                // FIX: Type correction for onSelect
                                                                onSelect={(date: Date | undefined) => setCurrentRequest(prev => ({ ...prev, endDate: date ? format(date, "yyyy-MM-dd") : '' }))}
                                                                initialFocus
                                                            />
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="reason" className="text-right">Reason</Label>
                                                    <Input
                                                        id="reason"
                                                        value={currentRequest?.reason || ''}
                                                        onChange={(e) => setCurrentRequest(prev => ({ ...prev, reason: e.target.value }))}
                                                        className="col-span-3"
                                                    />
                                                </div>
                                                {error && <p className="text-red-500 col-span-4 text-center">{error}</p>}
                                                <DialogFooter>
                                                    <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Request'}</Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
                                        <div className="relative w-full sm:w-1/3">
                                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Search requests..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="pl-8"
                                            />
                                        </div>
                                        <Select onValueChange={(value: LeaveStatus | 'all') => setFilterStatus(value)} value={filterStatus}>
                                            <SelectTrigger className="w-full sm:w-[180px]">
                                                <SelectValue placeholder="Filter by Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Statuses</SelectItem>
                                                {Object.values(LeaveStatus).map(status => (
                                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Select onValueChange={(value: string | 'all') => setFilterEmployee(value)} value={filterEmployee}>
                                            <SelectTrigger className="w-full sm:w-[180px]">
                                                <SelectValue placeholder="Filter by Employee" />
                                                            </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">All Employees</SelectItem>
                                                            {employees.map(emp => (
                                                                <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                    </div>

                                    {loading && <p className="text-center text-blue-500">Loading...</p>}
                                    {error && <p className="text-center text-red-500">Error: {error}</p>}

                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Employee</TableHead>
                                                    <TableHead>Leave Type</TableHead>
                                                    <TableHead>Dates</TableHead>
                                                    <TableHead>Days</TableHead>
                                                    <TableHead>Reason</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Approver</TableHead>
                                                    <TableHead className="text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredLeaveRequests.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center">No leave requests found.</TableCell>
                                                    </TableRow>
                                                )}
                                                {filteredLeaveRequests.map(request => (
                                                    <TableRow key={request.id}>
                                                        <TableCell className="font-medium">{request.employeeName}</TableCell>
                                                        <TableCell>{request.leaveTypeName}</TableCell>
                                                        <TableCell>{format(parseISO(request.startDate), 'MMM d, yyyy')} - {format(parseISO(request.endDate), 'MMM d, yyyy')}</TableCell>
                                                        <TableCell>{request.requestedDays}</TableCell>
                                                        <TableCell className="max-w-[150px] truncate">{request.reason}</TableCell>
                                                        <TableCell>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold
                                                             ${request.status === LeaveStatus.Approved ? 'bg-green-100 text-green-800'
                                                            : request.status === LeaveStatus.Pending ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-red-100 text-red-800'}`}>
                                                                {request.status}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>{request.approverName || 'N/A'}</TableCell>
                                                        <TableCell className="text-right flex gap-2 justify-end">
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                onClick={() => {
                                                                    setCurrentRequest(request);
                                                                    setIsFormOpen(true);
                                                                }}
                                                                aria-label="Edit request"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="icon"
                                                                onClick={() => deleteLeaveRequest(request.id)}
                                                                aria-label="Delete request"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                            {request.status === LeaveStatus.Pending && (
                                                                <>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => handleApproveReject(request.id, ApprovalStatus.Approved, employees[0].id)} // Mock approver Alice
                                                                        aria-label="Approve request"
                                                                    >
                                                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => handleApproveReject(request.id, ApprovalStatus.Rejected, employees[0].id)} // Mock approver Alice
                                                                        aria-label="Reject request"
                                                                    >
                                                                        <XCircle className="h-4 w-4 text-red-600" />
                                                                    </Button>
                                                                </>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* --- Leave Balances Tab --- */}
                        <TabsContent value="balances">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl font-semibold">Employee Leave Balances</CardTitle>
                                    <CardDescription>Overview of available and used leave days per employee.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Employee</TableHead>
                                                    <TableHead>Leave Type</TableHead>
                                                    <TableHead>Total Days</TableHead>
                                                    <TableHead>Used Days</TableHead>
                                                    <TableHead>Remaining Days</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {leaveBalances.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="text-center">No leave balances found.</TableCell>
                                                    </TableRow>
                                                )}
                                                {leaveBalances.map((balance, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell className="font-medium">{balance.employeeName}</TableCell>
                                                        <TableCell>{balance.leaveTypeName}</TableCell>
                                                        <TableCell>{balance.totalDays}</TableCell>
                                                        <TableCell className={`${balance.usedDays > 0 ? 'text-red-600 font-medium' : ''}`}>{balance.usedDays}</TableCell>
                                                        <TableCell className={`${balance.remainingDays <= 5 ? 'text-orange-600 font-medium' : 'text-green-600 font-medium'}`}>{balance.remainingDays}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* --- Calendar View Tab --- */}
                        <TabsContent value="calendar">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl font-semibold">Leave Calendar</CardTitle>
                                    <CardDescription>View approved leave requests on a calendar.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex justify-center mb-4">
                                        <Calendar
                                            mode="single"
                                            month={calendarMonth}
                                            onMonthChange={setCalendarMonth}
                                            selected={undefined} 
                                            className="rounded-md border shadow"
                                            components={{
                                                DayContent: ({ date }) => {
                                                    const events = getDayEvents(date);
                                                    return (
                                                        <div className="relative text-center">
                                                            <span className="text-sm">{format(date, "d")}</span>
                                                            {events.length > 0 && (
                                                                <div className="absolute bottom-0 left-0 right-0 flex justify-center pt-1">
                                                                    {events.map((event, index) => (
                                                                        <span key={index} className="h-2 w-2 rounded-full bg-blue-500 mx-[1px]" title={event.title}></span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                },
                                            }}
                                        />
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="text-lg font-semibold mb-2">Upcoming Approved Leaves:</h3>
                                        {calendarEvents.length === 0 && <p className="text-gray-600">No approved leaves found for the calendar.</p>}
                                        <ul className="space-y-2">
                                            {calendarEvents
                                                .filter(event => parseISO(event.end) >= new Date()) 
                                                .sort((a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime())
                                                .map(event => (
                                                    <li key={event.id} className="flex items-center gap-2 p-2 bg-blue-50 rounded-md shadow-sm">
                                                        <CalendarIcon className="h-4 w-4 text-blue-600" />
                                                        <span className="font-medium">{event.title}</span>
                                                        <span className="text-sm text-gray-600">({format(parseISO(event.start), 'MMM d')} - {format(parseISO(event.end), 'MMM d, yyyy')})</span>
                                                    </li>
                                                ))}
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
};

export default LeaveManagement;