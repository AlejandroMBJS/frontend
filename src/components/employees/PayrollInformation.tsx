import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle, Edit, Trash2, Search, ArrowUpDown, Loader2 } from 'lucide-react';

// =================================================================================
// 1. INTEGRATED TYPES
// =================================================================================

type PlanType = 'medical' | 'dental' | 'vision' | 'life';
type EnrollmentStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

interface BenefitPlan {
    id: string;
    name: string;
    type: PlanType;
    premium: number; // Monthly cost
    description: string;
}

interface Dependent {
    id: string;
    firstName: string;
    lastName: string;
    relationship: 'spouse' | 'child' | 'partner';
    isEnrolled: boolean;
}

interface EmployeeBenefitEnrollment {
    id: string;
    employeeId: string;
    enrollmentDate: string; // YYYY-MM-DD
    selectedPlans: BenefitPlan[];
    dependents: Dependent[];
    totalMonthlyCost: number;
    status: EnrollmentStatus;
    lastUpdated: string; // ISO 8601 string
}

interface BenefitsFilterOptions {
    planType: PlanType | 'all';
    status: EnrollmentStatus | 'all';
    searchQuery?: string;
}

interface SortOptions {
    key: keyof EmployeeBenefitEnrollment | 'employeeId' | 'totalMonthlyCost';
    direction: 'asc' | 'desc';
}

// =================================================================================
// 2. INTEGRATED MOCK DATA
// =================================================================================

const allMockBenefitPlans: BenefitPlan[] = [
    { id: 'm1', name: 'Gold PPO', type: 'medical', premium: 450.00, description: 'Low deductible medical plan.' },
    { id: 'm2', name: 'Bronze HMO', type: 'medical', premium: 280.50, description: 'High deductible medical plan.' },
    { id: 'd1', name: 'Standard Dental', type: 'dental', premium: 35.00, description: 'Covers major and minor services.' },
    { id: 'v1', name: 'Vision Basic', type: 'vision', premium: 12.50, description: 'Covers annual eye exam and glasses/contacts.' },
    { id: 'l1', name: 'Life 50k', type: 'life', premium: 15.00, description: '$50,000 term life insurance.' },
];

const mockDependents: Dependent[] = [
    { id: 'dpt1', firstName: 'Jane', lastName: 'Doe', relationship: 'spouse', isEnrolled: true },
    { id: 'dpt2', firstName: 'Max', lastName: 'Doe', relationship: 'child', isEnrolled: true },
    { id: 'dpt3', firstName: 'Sara', lastName: 'Doe', relationship: 'child', isEnrolled: false },
];

const mockEmployeeEnrollments: EmployeeBenefitEnrollment[] = [
    {
        id: 'enroll-101', employeeId: 'EMP001', enrollmentDate: '2025-01-01', status: 'approved',
        selectedPlans: [allMockBenefitPlans[0], allMockBenefitPlans[2], allMockBenefitPlans[3]],
        dependents: [{ ...mockDependents[0], isEnrolled: true }, { ...mockDependents[1], isEnrolled: true }],
        totalMonthlyCost: 500.00, lastUpdated: '2025-01-01T10:00:00Z'
    },
    {
        id: 'enroll-102', employeeId: 'EMP002', enrollmentDate: '2025-03-15', status: 'submitted',
        selectedPlans: [allMockBenefitPlans[1], allMockBenefitPlans[4]],
        dependents: [],
        totalMonthlyCost: 295.50, lastUpdated: '2025-03-15T14:30:00Z'
    },
    {
        id: 'enroll-103', employeeId: 'EMP003', enrollmentDate: '2025-08-20', status: 'draft',
        selectedPlans: [],
        dependents: [],
        totalMonthlyCost: 0.00, lastUpdated: '2025-08-20T09:00:00Z'
    },
];

// =================================================================================
// 3. MAIN COMPONENT
// =================================================================================

const BenefitsEnrollment: React.FC = () => {
    const [enrollments, setEnrollments] = useState<EmployeeBenefitEnrollment[]>(mockEmployeeEnrollments);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [currentEnrollment, setCurrentEnrollment] = useState<EmployeeBenefitEnrollment | null>(null);
    const [filters, setFilters] = useState<BenefitsFilterOptions>({ planType: 'all', status: 'all', searchQuery: '' });
    const [sort, setSort] = useState<SortOptions>({ key: 'enrollmentDate', direction: 'desc' });

    const { toast } = useToast();

    // Simulate API call to fetch data
    useEffect(() => {
        const fetchEnrollments = async () => {
            try {
                setLoading(true);
                await new Promise(resolve => setTimeout(resolve, 500)); 
                setEnrollments(mockEmployeeEnrollments);
                toast({
                    title: "Benefits Data Loaded",
                    description: "Mock employee benefits enrollment data has been loaded.",
                });
            } catch (err) {
                setError("Failed to load benefits data.");
                toast({
                    title: "Error",
                    description: "Failed to load benefits data.",
                    variant: "destructive",
                    action: <ToastAction altText="Try again">Try again</ToastAction>,
                });
            } finally {
                setLoading(false);
            }
        };
        fetchEnrollments();
    }, [toast]);

    const filteredAndSortedEnrollments = useMemo(() => {
        let filtered = enrollments;

        // Apply search query
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(enrollment =>
                enrollment.employeeId.toLowerCase().includes(query) ||
                enrollment.selectedPlans.some(plan => plan.name.toLowerCase().includes(query))
            );
        }

        // Apply plan type filter
        if (filters.planType && filters.planType !== 'all') {
            filtered = filtered.filter(enrollment =>
                enrollment.selectedPlans.some(plan => plan.type === filters.planType)
            );
        }

        // Apply status filter
        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(enrollment => enrollment.status === filters.status);
        }

        // Apply sorting
        filtered.sort((a, b) => {
            const sortKey = sort.key as keyof EmployeeBenefitEnrollment;
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }
            return 0;
        });

        return filtered;
    }, [enrollments, filters, sort]);

    const handleAddEnrollment = () => {
        setCurrentEnrollment({
            id: `enroll-${Date.now()}`,
            employeeId: '',
            enrollmentDate: new Date().toISOString().split('T')[0],
            selectedPlans: [],
            dependents: [],
            totalMonthlyCost: 0,
            status: 'draft',
            lastUpdated: new Date().toISOString(),
        });
        setIsModalOpen(true);
    };

    const handleEditEnrollment = (enrollment: EmployeeBenefitEnrollment) => {
        setCurrentEnrollment({ ...enrollment });
        setIsModalOpen(true);
    };

    const handleDeleteEnrollment = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this enrollment?")) return;
        
        try {
            setLoading(true);
            await new Promise(resolve => setTimeout(resolve, 300)); 
            setEnrollments((prev: EmployeeBenefitEnrollment[]) => prev.filter(e => e.id !== id));
            toast({
                title: "Enrollment Deleted",
                description: `Enrollment ${id} has been successfully deleted.`, 
            });
        } catch (err) {
            toast({
                title: "Error",
                description: "Failed to delete enrollment.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEnrollment = async () => {
        if (!currentEnrollment) return;

        // Basic validation
        if (!currentEnrollment.employeeId || currentEnrollment.selectedPlans.length === 0) {
            toast({ title: "Validation Error", description: "Employee ID and at least one plan are required.", variant: "destructive" });
            return;
        }

        try {
            setLoading(true);
            await new Promise(resolve => setTimeout(resolve, 500)); 

            const calculatedCost = currentEnrollment.selectedPlans.reduce((sum, plan) => sum + plan.premium, 0);
            
            const updatedEnrollment: EmployeeBenefitEnrollment = { 
                ...currentEnrollment, 
                lastUpdated: new Date().toISOString(),
                totalMonthlyCost: calculatedCost 
            };

            if (enrollments.find(e => e.id === updatedEnrollment.id)) {
                setEnrollments((prev: EmployeeBenefitEnrollment[]) => prev.map(e => (e.id === updatedEnrollment.id ? updatedEnrollment : e)));
                toast({ title: "Enrollment Updated", description: `Enrollment for ${updatedEnrollment.employeeId} has been updated.` });
            } else {
                setEnrollments((prev: EmployeeBenefitEnrollment[]) => [...prev, updatedEnrollment]);
                toast({ title: "Enrollment Added", description: `New enrollment for ${updatedEnrollment.employeeId} has been added.` });
            }
            setIsModalOpen(false);
            setCurrentEnrollment(null);
        } catch (err) {
            toast({ title: "Error", description: "Failed to save enrollment.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const handlePlanSelection = (plan: BenefitPlan, isSelected: boolean) => {
        if (!currentEnrollment) return;
        setCurrentEnrollment((prev: EmployeeBenefitEnrollment | null) => {
            if (!prev) return null;
            const selectedPlans = isSelected
                ? [...prev.selectedPlans.filter(p => p.type !== plan.type), plan] 
                : prev.selectedPlans.filter(p => p.id !== plan.id);
            return { ...prev, selectedPlans };
        });
    };

    const handleDependentUpdate = (dependent: Dependent, isEnrolled: boolean) => {
        if (!currentEnrollment) return;
        setCurrentEnrollment((prev: EmployeeBenefitEnrollment | null) => {
            if (!prev) return null;

            const existingIndex = prev.dependents.findIndex(dep => dep.id === dependent.id);
            
            let updatedDependents;
            if (existingIndex > -1) {
                // Update existing dependent's status
                updatedDependents = prev.dependents.map((dep, index) =>
                    index === existingIndex ? { ...dep, isEnrolled } : dep
                );
            } else if (isEnrolled) {
                // Add new dependent
                updatedDependents = [...prev.dependents, { ...dependent, isEnrolled: true }];
            } else {
                updatedDependents = prev.dependents;
            }
            
            return { ...prev, dependents: updatedDependents };
        });
    };
    
    // Helper function to get correct ARIA sort value
    const getAriaSortValue = (key: string): 'ascending' | 'descending' | 'none' => {
        if (sort.key !== key) {
            return 'none';
        }
        return sort.direction === 'asc' ? 'ascending' : 'descending';
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-label="Loading benefits data" />
                <span className="sr-only">Loading...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen text-red-500">
                <p role="alert">Error: {error}</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Benefits Enrollment Management</CardTitle>
                    <CardDescription>Manage employee benefit plans and dependent enrollments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row items-center justify-between mb-6 space-y-4 sm:space-y-0">
                        <div className="flex w-full sm:w-auto space-x-2">
                            <Input
                                type="text"
                                placeholder="Search by Employee ID or Plan Name..."
                                className="max-w-sm"
                                value={filters.searchQuery || ''}
                                onChange={(e) => setFilters((prev: BenefitsFilterOptions) => ({ ...prev, searchQuery: e.target.value }))}
                                aria-label="Search enrollments"
                            />
                            <Button onClick={() => setFilters((prev: BenefitsFilterOptions) => ({ ...prev, searchQuery: '' }))} variant="outline" aria-label="Clear search">
                                <Search className='h-4 w-4' />
                            </Button>
                        </div>
                        <div className="flex w-full sm:w-auto space-x-2">
                            <Select
                                value={filters.planType}
                                onValueChange={(value: PlanType | 'all') => setFilters((prev: BenefitsFilterOptions) => ({ ...prev, planType: value }))}
                            >
                                <SelectTrigger className="w-[180px]" aria-label="Filter by plan type">
                                    <SelectValue placeholder="Filter by Plan Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Plan Types</SelectItem>
                                    <SelectItem value="medical">Medical</SelectItem>
                                    <SelectItem value="dental">Dental</SelectItem>
                                    <SelectItem value="vision">Vision</SelectItem>
                                    <SelectItem value="life">Life</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={filters.status}
                                onValueChange={(value: EnrollmentStatus | 'all') => setFilters((prev: BenefitsFilterOptions) => ({ ...prev, status: value }))}
                            >
                                <SelectTrigger className="w-[180px]" aria-label="Filter by status">
                                    <SelectValue placeholder="Filter by Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="submitted">Submitted</SelectItem>
                                    <SelectItem value="approved">Approved</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleAddEnrollment} className="w-full sm:w-auto">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add New Enrollment
                        </Button>
                    </div>

                    <ScrollArea className="h-[600px] w-full rounded-md border">
                        <Table className="min-w-full">
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[150px]">
                                        <Button
                                            variant="ghost"
                                            onClick={() => setSort(prev => ({ key: 'employeeId', direction: prev.direction === 'asc' && prev.key === 'employeeId' ? 'desc' : 'asc' }))}
                                            aria-sort={getAriaSortValue('employeeId')}
                                        >
                                            Employee ID
                                            <ArrowUpDown className="ml-2 h-4 w-4" />
                                        </Button>
                                    </TableHead>
                                    <TableHead>
                                        <Button
                                            variant="ghost"
                                            onClick={() => setSort(prev => ({ key: 'enrollmentDate', direction: prev.direction === 'asc' && prev.key === 'enrollmentDate' ? 'desc' : 'asc' }))}
                                            aria-sort={getAriaSortValue('enrollmentDate')}
                                        >
                                            Enrollment Date
                                            <ArrowUpDown className="ml-2 h-4 w-4" />
                                        </Button>
                                    </TableHead>
                                    <TableHead>Selected Plans</TableHead>
                                    <TableHead>Dependents</TableHead>
                                    <TableHead className="text-right">
                                        <Button
                                            variant="ghost"
                                            onClick={() => setSort(prev => ({ key: 'totalMonthlyCost', direction: prev.direction === 'asc' && prev.key === 'totalMonthlyCost' ? 'desc' : 'asc' }))}
                                            aria-sort={getAriaSortValue('totalMonthlyCost')}
                                        >
                                            Total Cost
                                            <ArrowUpDown className="ml-2 h-4 w-4" />
                                        </Button>
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAndSortedEnrollments.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            No enrollments found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredAndSortedEnrollments.map((enrollment) => (
                                        <TableRow key={enrollment.id}>
                                            <TableCell className="font-medium">{enrollment.employeeId}</TableCell>
                                            <TableCell>{enrollment.enrollmentDate}</TableCell>
                                            <TableCell>
                                                {enrollment.selectedPlans.map(plan => plan.name).join(', ') || 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                {enrollment.dependents.filter(dep => dep.isEnrolled).map(dep => `${dep.firstName} ${dep.lastName}`).join(', ') || 'N/A'}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold">${enrollment.totalMonthlyCost.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                    enrollment.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    enrollment.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                                                    enrollment.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                    {enrollment.status.toUpperCase()}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEditEnrollment(enrollment)}
                                                    className="mr-2"
                                                    aria-label={`Edit enrollment for ${enrollment.employeeId}`}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteEnrollment(enrollment.id)}
                                                    aria-label={`Delete enrollment for ${enrollment.employeeId}`}
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </CardContent>
            </Card>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[800px] max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>{currentEnrollment?.id ? 'Edit Enrollment' : 'Add New Enrollment'}</DialogTitle>
                        <DialogDescription>
                            {currentEnrollment?.id ? `Edit details for enrollment ${currentEnrollment.employeeId}.` : 'Create a new employee benefits enrollment.'}
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="grid gap-4 py-4 flex-grow pr-6">
                        {currentEnrollment && (
                            <div className="grid gap-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="employeeId" className="text-right">Employee ID</Label>
                                    <Input
                                        id="employeeId"
                                        value={currentEnrollment.employeeId}
                                        onChange={(e) => setCurrentEnrollment((prev: EmployeeBenefitEnrollment | null) => prev ? { ...prev, employeeId: e.target.value } : null)}
                                        className="col-span-3"
                                        aria-required="true"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="enrollmentDate" className="text-right">Enrollment Date</Label>
                                    <Input
                                        id="enrollmentDate"
                                        type="date"
                                        value={currentEnrollment.enrollmentDate}
                                        onChange={(e) => setCurrentEnrollment((prev: EmployeeBenefitEnrollment | null) => prev ? { ...prev, enrollmentDate: e.target.value } : null)}
                                        className="col-span-3"
                                        aria-required="true"
                                    />
                                </div>

                                <h3 className="text-lg font-semibold mt-4">Select Plans</h3>
                                <div className="grid gap-2">
                                    {allMockBenefitPlans.map(plan => (
                                        <div key={plan.id} className="flex items-center space-x-2 p-2 border rounded-md">
                                            <Checkbox
                                                id={`plan-${plan.id}`}
                                                checked={currentEnrollment.selectedPlans.some(p => p.id === plan.id)}
                                                onCheckedChange={(checked) => handlePlanSelection(plan, checked as boolean)}
                                                aria-labelledby={`plan-label-${plan.id}`}
                                            />
                                            <Label htmlFor={`plan-${plan.id}`} className="flex-1 cursor-pointer" id={`plan-label-${plan.id}`}>
                                                <span className="font-medium">{plan.name}</span> - ${plan.premium.toFixed(2)}/month ({plan.type})
                                                <p className="text-sm text-gray-500">{plan.description}</p>
                                            </Label>
                                        </div>
                                    ))}
                                </div>

                                <h3 className="text-lg font-semibold mt-4">Manage Dependents</h3>
                                <div className="grid gap-2">
                                    {mockDependents.map(dependent => (
                                        <div key={dependent.id} className="flex items-center space-x-2 p-2 border rounded-md">
                                            <Checkbox
                                                id={`dependent-${dependent.id}`}
                                                checked={currentEnrollment.dependents.some(d => d.id === dependent.id && d.isEnrolled)}
                                                onCheckedChange={(checked) => handleDependentUpdate(dependent, checked as boolean)}
                                                aria-labelledby={`dependent-label-${dependent.id}`}
                                            />
                                            <Label htmlFor={`dependent-${dependent.id}`} className="flex-1 cursor-pointer" id={`dependent-label-${dependent.id}`}>
                                                <span className="font-medium">{dependent.firstName} {dependent.lastName}</span> ({dependent.relationship})
                                            </Label>
                                        </div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4 mt-4 p-3 border-t border-gray-200">
                                    <Label className="text-right font-bold">Calculated Monthly Cost</Label>
                                    <div className="col-span-3 text-xl font-bold text-green-700">
                                        ${currentEnrollment.selectedPlans.reduce((sum, plan) => sum + plan.premium, 0).toFixed(2)}
                                    </div>
                                </div>

                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="status" className="text-right">Status</Label>
                                    <Select
                                        value={currentEnrollment.status}
                                        onValueChange={(value: EnrollmentStatus) => setCurrentEnrollment((prev: EmployeeBenefitEnrollment | null) => prev ? { ...prev, status: value } : null)}
                                    >
                                        <SelectTrigger className="col-span-3" aria-label="Enrollment status">
                                            <SelectValue placeholder="Select Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">Draft</SelectItem>
                                            <SelectItem value="submitted">Submitted</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        )}
                    </ScrollArea>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveEnrollment} disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Save Enrollment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default BenefitsEnrollment;