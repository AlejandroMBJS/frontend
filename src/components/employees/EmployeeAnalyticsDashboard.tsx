import React, { useState, useEffect, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpDown, PlusCircle, Search, Edit, Trash2 } from 'lucide-react';

// =================================================================================
// 1. INTEGRATED TYPES
// =================================================================================

type EmployeeStatus = 'active' | 'inactive' | 'on_leave';

interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    role: string;
    hireDate: string;
    status: EmployeeStatus;
    performanceScore: number;
}

interface PerformanceMetric {
    date: string; // YYYY-MM-DD
    score: number;
}

interface EmployeePerformanceSummary {
    employeeId: string;
    trends: PerformanceMetric[];
    // Other summary data can be added here
}

interface FilterOptions {
    department?: string;
    role?: string;
    status?: EmployeeStatus;
    minPerformanceScore?: number;
    maxPerformanceScore?: number;
}

interface SortOptions {
    key: keyof Employee | keyof EmployeePerformanceSummary | 'firstName' | 'lastName';
    direction: 'asc' | 'desc';
}

// =================================================================================
// 2. INTEGRATED MOCK DATA
// =================================================================================

const mockEmployees: Employee[] = [
    { id: 'emp001', firstName: 'Alice', lastName: 'Johnson', email: 'alice@corp.com', department: 'Engineering', role: 'Software Engineer', hireDate: '2020-01-15', status: 'active', performanceScore: 92 },
    { id: 'emp002', firstName: 'Bob', lastName: 'Smith', email: 'bob@corp.com', department: 'Sales', role: 'Account Executive', hireDate: '2019-05-20', status: 'active', performanceScore: 85 },
    { id: 'emp003', firstName: 'Charlie', lastName: 'Brown', email: 'charlie@corp.com', department: 'Marketing', role: 'Digital Strategist', hireDate: '2021-11-01', status: 'on_leave', performanceScore: 78 },
    { id: 'emp004', firstName: 'Diana', lastName: 'Prince', email: 'diana@corp.com', department: 'HR', role: 'HR Manager', hireDate: '2018-03-10', status: 'active', performanceScore: 95 },
    { id: 'emp005', firstName: 'Evan', lastName: 'Taylor', email: 'evan@corp.com', department: 'Engineering', role: 'DevOps Specialist', hireDate: '2022-08-25', status: 'inactive', performanceScore: 65 },
];

const mockEmployeeSummaries: EmployeePerformanceSummary[] = [
    {
        employeeId: 'emp001',
        trends: [
            { date: '2024-01', score: 88 },
            { date: '2024-04', score: 90 },
            { date: '2024-07', score: 92 },
        ],
    },
    {
        employeeId: 'emp002',
        trends: [
            { date: '2024-01', score: 80 },
            { date: '2024-04', score: 85 },
            { date: '2024-07', score: 87 },
        ],
    },
    {
        employeeId: 'emp003',
        trends: [
            { date: '2024-01', score: 75 },
            { date: '2024-04', score: 78 },
            { date: '2024-07', score: 76 },
        ],
    },
    {
        employeeId: 'emp004',
        trends: [
            { date: '2024-01', score: 94 },
            { date: '2024-04', score: 95 },
            { date: '2024-07', score: 95 },
        ],
    },
    {
        employeeId: 'emp005',
        trends: [
            { date: '2024-01', score: 70 },
            { date: '2024-04', score: 68 },
            { date: '2024-07', score: 65 },
        ],
    },
];

// =================================================================================
// 3. MAIN COMPONENT LOGIC
// =================================================================================

const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0,
            v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

const EmployeeAnalyticsDashboard: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [employeeSummaries, setEmployeeSummaries] = useState<EmployeePerformanceSummary[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<FilterOptions>({});
    const [sort, setSort] = useState<SortOptions>({ key: 'firstName', direction: 'asc' });
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    // Initial Data Fetch/Load
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Simulate API call using integrated mock data
                await new Promise(resolve => setTimeout(resolve, 500)); 
                setEmployees(mockEmployees);
                setEmployeeSummaries(mockEmployeeSummaries);
            } catch (err) {
                setError('Failed to load initial employee data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleFilterChange = (key: keyof FilterOptions, value: string | number | undefined) => {
        // FIX: Map the "all" value to undefined to clear the filter
        const newValue = value === 'all' ? undefined : value;

        setFilters(prev => ({
            ...prev,
            [key]: newValue,
        }));
    };

    const handleSort = (key: SortOptions['key']) => {
        setSort(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    };
    
    // Function to map internal sort state to ARIA standard values
    const getAriaSortValue = (key: SortOptions['key']): 'ascending' | 'descending' | 'none' => {
        if (sort.key !== key) {
            return 'none';
        }
        return sort.direction === 'asc' ? 'ascending' : 'descending';
    };

    const filteredAndSortedEmployees = useMemo(() => {
        let filtered = employees.filter(emp =>
            emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.role.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (filters.department) {
            filtered = filtered.filter(emp => emp.department === filters.department);
        }
        if (filters.role) {
            filtered = filtered.filter(emp => emp.role === filters.role);
        }
        if (filters.status) {
            filtered = filtered.filter(emp => emp.status === filters.status);
        }
        if (filters.minPerformanceScore !== undefined) {
            filtered = filtered.filter(emp => emp.performanceScore >= (filters.minPerformanceScore || 0));
        }
        if (filters.maxPerformanceScore !== undefined) {
            filtered = filtered.filter(emp => emp.performanceScore <= (filters.maxPerformanceScore || 100));
        }

        return filtered.sort((a, b) => {
            const aValue = (a as any)[sort.key] !== undefined ? (a as any)[sort.key] : (employeeSummaries.find(s => s.employeeId === a.id)?.[sort.key as keyof EmployeePerformanceSummary] || 0);
            const bValue = (b as any)[sort.key] !== undefined ? (b as any)[sort.key] : (employeeSummaries.find(s => s.employeeId === b.id)?.[sort.key as keyof EmployeePerformanceSummary] || 0);

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }
            return 0;
        });
    }, [employees, employeeSummaries, filters, sort, searchTerm]);

    const handleAddEditEmployee = (employeeData: Employee) => {
        if (editingEmployee) {
            setEmployees(prev => prev.map(emp => (emp.id === employeeData.id ? employeeData : emp)));
        } else {
            setEmployees(prev => [...prev, { ...employeeData, id: generateUUID() }]);
        }
        setIsAddEditModalOpen(false);
        setEditingEmployee(null);
    };

    const handleDeleteEmployee = (id: string) => {
        setEmployees(prev => prev.filter(emp => emp.id !== id));
        setEmployeeSummaries(prev => prev.filter(summary => summary.employeeId !== id));
    };

    const departments = Array.from(new Set(employees.map(emp => emp.department)));
    const roles = Array.from(new Set(employees.map(emp => emp.role)));

    if (loading) return <div className="p-4 text-center">Loading employee data...</div>;
    if (error) return <div className="p-4 text-center text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4 space-y-6" aria-label="Employee Analytics Dashboard">
            <h1 className="text-3xl font-bold mb-6">Employee Analytics Dashboard</h1>

            {/* Dashboard Header and Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                <div className="relative w-full md:w-1/3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                        type="text"
                        placeholder="Search employees..."
                        className="pl-9 pr-3 py-2 border rounded-md w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        aria-label="Search employees by name, email, department, or role"
                    />
                </div>
                <div className="flex flex-wrap gap-4 w-full md:w-2/3 justify-end">
                    {/* Select for Department - FIX APPLIED */}
                    <Select onValueChange={(value) => handleFilterChange('department', value)} value={filters.department || 'all'}>
                        <SelectTrigger className="w-[180px]" aria-label="Filter by Department">
                            <SelectValue placeholder="Filter by Department" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Departments</SelectItem>
                            {departments.map(dept => <SelectItem key={dept} value={dept}>{dept}</SelectItem>)}
                        </SelectContent>
                    </Select>

                    {/* Select for Status - FIX APPLIED */}
                    <Select onValueChange={(value) => handleFilterChange('status', value)} value={filters.status || 'all'}>
                        <SelectTrigger className="w-[180px]" aria-label="Filter by Status">
                            <SelectValue placeholder="Filter by Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="on_leave">On Leave</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button
                        onClick={() => { setEditingEmployee(null); setIsAddEditModalOpen(true); }}
                        className="flex items-center gap-2"
                        aria-label="Add New Employee"
                    >
                        <PlusCircle className="h-4 w-4" /> Add Employee
                    </Button>
                </div>
            </div>

            {/* Employee Table */}
            <div className="overflow-x-auto border rounded-md shadow-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {/* Corrected aria-sort mapping */}
                            <TableHead className="cursor-pointer" onClick={() => handleSort('firstName')} aria-sort={getAriaSortValue('firstName')}>
                                Name <ArrowUpDown className="ml-2 h-4 w-4 inline" />
                            </TableHead>
                            
                            {/* Corrected aria-sort mapping */}
                            <TableHead className="cursor-pointer" onClick={() => handleSort('department')} aria-sort={getAriaSortValue('department')}>
                                Department <ArrowUpDown className="ml-2 h-4 w-4 inline" />
                            </TableHead>
                            
                            {/* Corrected aria-sort mapping */}
                            <TableHead className="cursor-pointer" onClick={() => handleSort('role')} aria-sort={getAriaSortValue('role')}>
                                Role <ArrowUpDown className="ml-2 h-4 w-4 inline" />
                            </TableHead>
                            
                            {/* Corrected aria-sort mapping */}
                            <TableHead className="cursor-pointer" onClick={() => handleSort('status')} aria-sort={getAriaSortValue('status')}>
                                Status <ArrowUpDown className="ml-2 h-4 w-4 inline" />
                            </TableHead>
                            
                            {/* Corrected aria-sort mapping */}
                            <TableHead className="cursor-pointer" onClick={() => handleSort('performanceScore')} aria-sort={getAriaSortValue('performanceScore')}>
                                Score <ArrowUpDown className="ml-2 h-4 w-4 inline" />
                            </TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredAndSortedEmployees.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-gray-500">No employees found matching the criteria.</TableCell>
                            </TableRow>
                        ) : (
                            filteredAndSortedEmployees.map(employee => {
                                return (
                                    <TableRow key={employee.id}>
                                        <TableCell className="font-medium">{employee.firstName} {employee.lastName}</TableCell>
                                        <TableCell>{employee.department}</TableCell>
                                        <TableCell>{employee.role}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                employee.status === 'active' ? 'bg-green-100 text-green-800' :
                                                employee.status === 'inactive' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {employee.status.replace('_', ' ')}
                                            </span>
                                        </TableCell>
                                        <TableCell>{employee.performanceScore}</TableCell>
                                        <TableCell className="text-right whitespace-nowrap">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => { setEditingEmployee(employee); setIsAddEditModalOpen(true); }}
                                                className="mr-1 hover:bg-blue-100"
                                                aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                                            >
                                                <Edit className="h-4 w-4 text-blue-500" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDeleteEmployee(employee.id)}
                                                className="hover:bg-red-100"
                                                aria-label={`Delete ${employee.firstName} ${employee.lastName}`}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-500" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Performance Trends Chart */}
            <h2 className="text-2xl font-bold mt-8 mb-4">Performance Trends</h2>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={employeeSummaries.flatMap(s => s.trends.map(t => ({ ...t, employeeId: s.employeeId })))}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[60, 100]} />
                        <Tooltip />
                        {employeeSummaries.slice(0, 3).map((summary, index) => {
                            const employee = employees.find(e => e.id === summary.employeeId);
                            const lineData = summary.trends.map(t => ({ date: t.date, score: t.score }));
                            return (
                                <Line
                                    key={summary.employeeId}
                                    type="monotone"
                                    dataKey="score"
                                    data={lineData}
                                    name={`${employee?.firstName} ${employee?.lastName}`}
                                    stroke={['#3b82f6', '#10b981', '#f59e0b'][index % 3]}
                                    strokeWidth={2}
                                    activeDot={{ r: 6 }}
                                />
                            );
                        })}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Add/Edit Employee Modal */}
            <Dialog open={isAddEditModalOpen} onOpenChange={setIsAddEditModalOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
                        <DialogDescription>
                            {editingEmployee ? 'Make changes to employee details here.' : 'Fill in the details for the new employee.'}
                        </DialogDescription>
                    </DialogHeader>
                    <EmployeeForm
                        initialData={editingEmployee}
                        onSubmit={handleAddEditEmployee}
                        onCancel={() => setIsAddEditModalOpen(false)}
                        allDepartments={departments}
                        allRoles={roles}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};

// =================================================================================
// 4. EMPLOYEE FORM COMPONENT
// =================================================================================

interface EmployeeFormProps {
    initialData?: Employee | null;
    onSubmit: (data: Employee) => void;
    onCancel: () => void;
    allDepartments: string[];
    allRoles: string[];
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ initialData, onSubmit, onCancel, allDepartments, allRoles }) => {
    const [formData, setFormData] = useState<Employee>(initialData || {
        id: '', 
        firstName: '',
        lastName: '',
        email: '',
        department: allDepartments[0] || 'Engineering', 
        role: allRoles[0] || 'Software Engineer',
        hireDate: new Date().toISOString().split('T')[0],
        status: 'active',
        performanceScore: 75,
    });

    // Update formData when initialData changes
    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
    }, [initialData]);

    // Handle standard input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: id === 'performanceScore' ? parseInt(value) : value,
        }));
    };
    
    // Handle Radix Select changes
    const handleSelectChange = (id: keyof Employee, value: string) => {
        setFormData(prev => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="firstName" className="text-right">First Name</Label>
                <Input id="firstName" value={formData.firstName} onChange={handleChange} className="col-span-3" required aria-label="First Name" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="lastName" className="text-right">Last Name</Label>
                <Input id="lastName" value={formData.lastName} onChange={handleChange} className="col-span-3" required aria-label="Last Name" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} className="col-span-3" required aria-label="Email" />
            </div>
            
            {/* Radix Select for Department */}
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="department" className="text-right">Department</Label>
                <Select onValueChange={(value) => handleSelectChange('department', value)} value={formData.department}>
                    <SelectTrigger className="col-span-3" aria-label="Department">
                        <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent>
                        {allDepartments.map(dept => <SelectItem key={dept} value={dept}>{dept}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            
            {/* Radix Select for Role */}
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">Role</Label>
                <Select onValueChange={(value) => handleSelectChange('role', value)} value={formData.role}>
                    <SelectTrigger className="col-span-3" aria-label="Role">
                        <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent>
                        {allRoles.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="hireDate" className="text-right">Hire Date</Label>
                <Input id="hireDate" type="date" value={formData.hireDate.split('T')[0]} onChange={handleChange} className="col-span-3" required aria-label="Hire Date" />
            </div>
            
            {/* Radix Select for Status */}
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <Select onValueChange={(value) => handleSelectChange('status', value as EmployeeStatus)} value={formData.status}>
                    <SelectTrigger className="col-span-3" aria-label="Status">
                        <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="on_leave">On Leave</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="performanceScore" className="text-right">Performance Score</Label>
                <Input 
                    id="performanceScore" 
                    type="number" 
                    value={formData.performanceScore} 
                    onChange={handleChange} 
                    className="col-span-3" 
                    min={0} 
                    max={100} 
                    aria-label="Performance Score" 
                />
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
                {/* Radix Buttons */}
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit">{initialData ? 'Save Changes' : 'Add Employee'}</Button>
            </div>
        </form>
    );
};

export default EmployeeAnalyticsDashboard;