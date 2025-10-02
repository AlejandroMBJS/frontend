import React, { useState, useEffect, useMemo, useCallback, ChangeEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import * as Dialog from '@radix-ui/react-dialog';
import * as Select from '@radix-ui/react-select';
import { CheckIcon, ChevronDownIcon } from '@radix-ui/react-icons';

// =================================================================================
// 1. INTEGRATED TYPES (Updated for Unified Records)
// =================================================================================

type EntryStatus = 'clocked_in' | 'clocked_out';
type IncidentType = 'Absence' | 'Vacation' | 'Sick Leave' | 'Tardy';
type RecordType = 'Attendance' | 'Incident';

interface Break {
    id: string;
    breakStartTime: string;
    breakEndTime: string | null;
}

interface TimeEntry {
    id: string;
    userId: string;
    date: string;
    startTime: string;
    endTime: string | null;
    project: string; 
    task: string;
    status: EntryStatus;
    breaks?: Break[];
    department: string; 
    plant: string;      
}

interface Incident {
    id: string;
    userId: string;
    type: IncidentType;
    date: string;
    details: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

// NEW: Unified structure for combined display
interface UnifiedRecord {
    id: string;
    userId: string;
    date: string;
    type: RecordType;
    // Data specific to Attendance
    startTime?: string;
    endTime?: string | null;
    attendanceStatus?: EntryStatus;
    // Data specific to Incident
    incidentType?: IncidentType;
    incidentDetails?: string;
    incidentStatus?: string;
    // Common data
    department: string;
    plant: string;
}

interface User {
    id: string;
    name: string;
    role: 'employee' | 'manager' | 'hr';
    department: string;
    plant: string;
}

interface TimeEntryFilter {
    userId?: string;
    status?: EntryStatus;
    date?: string;
    department?: string;
    plant?: string;
    periodStart?: string;
    periodEnd?: string;
}

const START_DATE = new Date('2025-01-01');
const DAYS_PER_PERIOD = 30;
const MAX_PERIODS = 12;
const pageSize = 10; 
const USE_MOCK_DATA = true;

interface PeriodRange {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
}

const generatePeriods = (): PeriodRange[] => {
    const periods: PeriodRange[] = [];
    let currentStartDate = START_DATE;

    for (let i = 1; i <= MAX_PERIODS; i++) {
        let currentEndDate = new Date(currentStartDate);
        currentEndDate.setDate(currentStartDate.getDate() + DAYS_PER_PERIOD - 1);
        
        periods.push({
            id: `P${i}`,
            name: `Period ${i} (${currentStartDate.toLocaleDateString()} - ${currentEndDate.toLocaleDateString()})`,
            startDate: currentStartDate.toISOString().split('T')[0],
            endDate: currentEndDate.toISOString().split('T')[0],
        });

        currentStartDate = new Date(currentEndDate);
        currentStartDate.setDate(currentEndDate.getDate() + 1);
        
        if (currentStartDate.getFullYear() > new Date().getFullYear() + 1) break; 
    }
    return periods;
};

const PERIODS_MAPPING = generatePeriods();

const mockUsers: User[] = [
    { id: 'u1', name: 'Alice Johnson', role: 'employee', department: 'Engineering', plant: 'Plant A' },
    { id: 'u2', name: 'Bob Smith', role: 'manager', department: 'Management', plant: 'Plant B' },
    { id: 'u3', name: 'Charlie HR', role: 'hr', department: 'HR', plant: 'Head Office' }, 
    { id: 'u4', name: 'Diana Lee', role: 'employee', department: 'Manufacturing', plant: 'Plant A' },
    { id: 'u5', name: 'Evan Clark', role: 'employee', department: 'Production', plant: 'Plant C' },
];

const userMap = new Map(mockUsers.map(u => [u.id, u]));

const createMockEntry = (entry: Omit<TimeEntry, 'department' | 'plant'>): TimeEntry => {
    const user = userMap.get(entry.userId);
    return {
        ...entry,
        department: user?.department || 'Unknown',
        plant: user?.plant || 'Unknown',
    };
};

let globalMockTimeEntries: TimeEntry[] = [
    createMockEntry({ id: uuidv4(), userId: 'u1', date: '2025-09-28', startTime: '09:00', endTime: '17:00', project: 'Alpha', task: 'Dev', status: 'clocked_out' }),
    createMockEntry({ id: uuidv4(), userId: 'u1', date: '2025-09-29', startTime: '09:00', endTime: '18:00', project: 'Alpha', task: 'Dev', status: 'clocked_out', breaks: [{ id: uuidv4(), breakStartTime: '13:00', breakEndTime: '14:00' }] }),
    createMockEntry({ id: uuidv4(), userId: 'u4', date: '2025-09-28', startTime: '10:00', endTime: '18:00', project: 'Beta', task: 'Design', status: 'clocked_out' }),
    createMockEntry({ id: uuidv4(), userId: 'u5', date: '2025-10-01', startTime: '07:30', endTime: '15:30', project: 'Maintenance', task: 'Check Line 2', status: 'clocked_out' }),
    createMockEntry({ id: uuidv4(), userId: 'u2', date: '2025-09-29', startTime: '10:00', endTime: '18:00', project: 'Alpha', task: 'Management', status: 'clocked_out' }),
    createMockEntry({ id: uuidv4(), userId: 'u4', date: '2025-09-27', startTime: '09:00', endTime: '17:00', project: 'Beta', task: 'Design', status: 'clocked_out' }),
    createMockEntry({ id: uuidv4(), userId: 'u1', date: '2025-10-02', startTime: '08:00', endTime: null, project: 'Project X', task: 'New Task', status: 'clocked_in' }), 
];

let mockIncidents: Incident[] = [
    { id: uuidv4(), userId: 'u1', type: 'Sick Leave', date: '2025-09-26', details: 'Fever and cold.', status: 'Approved' },
    { id: uuidv4(), userId: 'u4', type: 'Vacation', date: '2025-10-05', details: 'Planned trip.', status: 'Pending' },
    { id: uuidv4(), userId: 'u5', type: 'Tardy', date: '2025-09-28', details: 'Arrived 15 minutes late.', status: 'Approved' },
    { id: uuidv4(), userId: 'u1', type: 'Absence', date: '2025-10-06', details: 'No communication.', status: 'Rejected' },
    { id: uuidv4(), userId: 'u2', type: 'Vacation', date: '2025-09-29', details: 'Holiday', status: 'Approved' },
    { id: uuidv4(), userId: 'u5', type: 'Sick Leave', date: '2025-09-29', details: 'Stomach bug', status: 'Pending' },
];

const mockApiCall = <T,>(data: T, delay = 100): Promise<T> => 
    new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), delay));

// --- MOCK/FETCH FUNCTIONS (Search Term removed) ---

const fetchTimeEntriesForUser = async (filter: TimeEntryFilter): Promise<TimeEntry[]> => {
    if (USE_MOCK_DATA) {
        let entries = globalMockTimeEntries.slice();

        if (filter.status) entries = entries.filter(e => e.status === filter.status);
        if (filter.userId) entries = entries.filter(e => e.userId === filter.userId);
        if (filter.department) entries = entries.filter(e => e.department === filter.department);
        if (filter.plant) entries = entries.filter(e => e.plant === filter.plant);

        if (filter.periodStart && filter.periodEnd) {
            entries = entries.filter(e => e.date >= filter.periodStart! && e.date <= filter.periodEnd!);
        } else if (filter.date) {
            entries = entries.filter(e => e.date === filter.date);
        }
        
        return mockApiCall(entries);
    }
    return []; 
};

const fetchIncidentsForUser = async (filter: TimeEntryFilter): Promise<Incident[]> => {
    if (USE_MOCK_DATA) {
        let incidents = mockIncidents.slice();

        if (filter.userId) incidents = incidents.filter(i => i.userId === filter.userId);

        if (filter.periodStart && filter.periodEnd) {
            incidents = incidents.filter(i => i.date >= filter.periodStart! && i.date <= filter.periodEnd!);
        } else if (filter.date) {
            incidents = incidents.filter(i => i.date === filter.date);
        }

        return mockApiCall(incidents);
    }
    return []; 
};


// =================================================================================
// 3. CORE UI COMPONENTS
// =================================================================================

/**
 * Pagination Component.
 */
const Pagination: React.FC<{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }> = ({ currentPage, totalPages, onPageChange }) => {
    const isFirstPage = currentPage === 1;
    const isLastPage = currentPage === totalPages;

    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-center items-center space-x-2 mt-6">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={isFirstPage}
                className="p-2 border rounded-md bg-gray-200 disabled:opacity-50 hover:bg-gray-300 transition-colors"
            >
                Previous
            </button>
            <span className="font-medium text-gray-700">
                Page {currentPage} of {totalPages}
            </span>
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={isLastPage}
                className="p-2 border rounded-md bg-gray-200 disabled:opacity-50 hover:bg-gray-300 transition-colors"
            >
                Next
            </button>
        </div>
    );
};

/**
 * Employee Selector Component.
 */
const EmployeeSelector: React.FC<{ users: User[], onSelectUser: (userId: string | undefined) => void, selectedUserId: string | undefined }> = ({ users, onSelectUser, selectedUserId }) => {
    const employees = users.filter(u => u.role !== 'hr'); 

    return (
        <div className="flex flex-col space-y-2">
            <label className="text-lg font-medium text-gray-700">Select Employee:</label>
            <Select.Root value={selectedUserId || 'all'} onValueChange={(value) => onSelectUser(value === 'all' ? undefined : value)}>
                <Select.Trigger 
                    className="p-3 border border-gray-300 rounded-md w-full md:w-80 flex justify-between items-center bg-white shadow-sm hover:border-blue-500 transition-colors" 
                    aria-label="Employee"
                >
                    <Select.Value placeholder="Select an employee..." />
                    <Select.Icon className="ml-2"><ChevronDownIcon /></Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                    <Select.Content className="bg-white rounded-md shadow-lg z-50 max-h-[300px] overflow-auto border border-gray-200">
                        <Select.Viewport className="p-1">
                            <Select.Item value="all" className="p-2 hover:bg-blue-50 cursor-pointer flex items-center justify-between focus:outline-none focus:bg-blue-100">
                                <Select.ItemText>All Employees (Overview)</Select.ItemText>
                            </Select.Item>
                            <Select.Separator className="h-px bg-gray-200 m-1" />
                            {employees.map(user => (
                                <Select.Item key={user.id} value={user.id} className="p-2 hover:bg-blue-50 cursor-pointer flex items-center justify-between focus:outline-none focus:bg-blue-100">
                                    <Select.ItemText>{user.name} ({user.role})</Select.ItemText>
                                    <Select.ItemIndicator className="ml-2">
                                        <CheckIcon className="text-blue-600" />
                                    </Select.ItemIndicator>
                                </Select.Item>
                            ))}
                        </Select.Viewport>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        </div>
    );
};


/**
 * Filter Component (Search eliminated).
 */
const HRFilterAndSearch: React.FC<{ 
    onFilterChange: (filter: TimeEntryFilter) => void, 
    selectedUserId: string | undefined,
    allUsers: User[] 
}> = ({ onFilterChange, selectedUserId, allUsers }) => {
    const [dateFilter, setDateFilter] = useState(''); 
    const [departmentFilter, setDepartmentFilter] = useState('all'); 
    const [plantFilter, setPlantFilter] = useState('all'); 
    const [periodFilter, setPeriodFilter] = useState('all');

    const uniqueDepartments = useMemo(() => {
        return ['all', ...Array.from(new Set(allUsers.filter(u => u.role !== 'hr').map(u => u.department)))];
    }, [allUsers]);

    const uniquePlants = useMemo(() => {
        return ['all', ...Array.from(new Set(allUsers.filter(u => u.role !== 'hr').map(u => u.plant)))];
    }, [allUsers]);
    
    const periods = useMemo(() => PERIODS_MAPPING, []);

    useEffect(() => {
        const filter: TimeEntryFilter = {};
        
        if (selectedUserId) filter.userId = selectedUserId;
        if (departmentFilter !== 'all') filter.department = departmentFilter;
        if (plantFilter !== 'all') filter.plant = plantFilter;
        
        if (periodFilter !== 'all') {
            const selectedPeriod = periods.find(p => p.id === periodFilter);
            if (selectedPeriod) {
                filter.periodStart = selectedPeriod.startDate;
                filter.periodEnd = selectedPeriod.endDate;
            }
        } else if (dateFilter) {
            filter.date = dateFilter;
        }
        
        onFilterChange(filter);
    }, [selectedUserId, dateFilter, departmentFilter, plantFilter, periodFilter, onFilterChange, periods]);


    return (
        <div className="flex flex-wrap gap-4 p-4 border rounded-lg bg-blue-50">
            
            {/* Period Filter */}
            <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-600 mb-1">🗓️ Period (30 days):</label>
                <Select.Root value={periodFilter} onValueChange={(v) => { setPeriodFilter(v); setDateFilter(''); }}>
                    <Select.Trigger className="p-2 border border-gray-300 rounded-md w-full md:w-56 flex justify-between items-center bg-white shadow-sm" aria-label="Filter by Period">
                        <Select.Value placeholder="Select Period..." />
                        <Select.Icon className="ml-2"><ChevronDownIcon /></Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                        <Select.Content className="bg-white rounded-md shadow-lg z-50">
                            <Select.Viewport className="p-1 max-h-60 overflow-y-auto">
                                <Select.Item value="all" className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none font-bold">All Periods</Select.Item>
                                {periods.map(p => (
                                    <Select.Item key={p.id} value={p.id} className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none text-sm">{p.name}</Select.Item>
                                ))}
                            </Select.Viewport>
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
            </div>
            
            {/* Individual Date Filter */}
            <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-600 mb-1">📅 Specific Date:</label>
                <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value); setPeriodFilter('all'); }}
                    disabled={periodFilter !== 'all'}
                    className={`p-2 border border-gray-300 rounded-md bg-white w-40 focus:ring-blue-500 focus:border-blue-500 ${periodFilter !== 'all' ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
            </div>

            {/* Department Filter */}
            <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-600 mb-1">👥 Dept:</label>
                <Select.Root value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <Select.Trigger className="p-2 border border-gray-300 rounded-md w-40 flex justify-between items-center bg-white shadow-sm" aria-label="Filter by Department">
                        <Select.Value placeholder="Department" />
                        <Select.Icon className="ml-2"><ChevronDownIcon /></Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                        <Select.Content className="bg-white rounded-md shadow-lg z-50">
                            <Select.Viewport className="p-1">
                                <Select.Item value="all" className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none">All Depts</Select.Item>
                                {uniqueDepartments.map(d => (
                                    <Select.Item key={d} value={d} className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none">{d}</Select.Item>
                                ))}
                            </Select.Viewport>
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
            </div>


            {/* Plant Filter */}
            <div className="flex flex-col">
                <label className="text-xs font-medium text-gray-600 mb-1">🏭 Plant:</label>
                <Select.Root value={plantFilter} onValueChange={setPlantFilter}>
                    <Select.Trigger className="p-2 border border-gray-300 rounded-md w-40 flex justify-between items-center bg-white shadow-sm" aria-label="Filter by Plant">
                        <Select.Value placeholder="Plant" />
                        <Select.Icon className="ml-2"><ChevronDownIcon /></Select.Icon>
                    </Select.Trigger>
                    <Select.Portal>
                        <Select.Content className="bg-white rounded-md shadow-lg z-50">
                            <Select.Viewport className="p-1">
                                <Select.Item value="all" className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none">All Plants</Select.Item>
                                {uniquePlants.map(p => (
                                    <Select.Item key={p} value={p} className="p-2 hover:bg-gray-100 cursor-pointer focus:outline-none">{p}</Select.Item>
                                ))}
                            </Select.Viewport>
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
            </div>
            
        </div>
    );
};



/**
 * Utility to get color coding and summary text for Incidents. (IMPROVED COLORS)
 */
const getIncidentStyles = (record: UnifiedRecord) => {
    let bgColor = 'bg-white';
    let borderColor = 'border-gray-200';
    let summary = '';
    let textColor = 'text-gray-800';
    
    switch (record.incidentType) {
        case 'Absence':
            bgColor = 'bg-red-100'; 
            borderColor = 'border-red-600';
            textColor = 'text-red-700';
            summary = 'ABSENCE';
            break;
        case 'Vacation':
            bgColor = 'bg-green-100'; 
            borderColor = 'border-green-600';
            textColor = 'text-green-700';
            summary = 'VACATION';
            break;
        case 'Sick Leave':
            bgColor = 'bg-indigo-100'; 
            borderColor = 'border-indigo-600';
            textColor = 'text-indigo-700';
            summary = 'SICK LEAVE';
            break;
        case 'Tardy':
            bgColor = 'bg-yellow-100'; 
            borderColor = 'border-yellow-600';
            textColor = 'text-yellow-800';
            summary = 'TARDY (Late)';
            break;
        default:
            break;
    }
    
    return { bgColor, borderColor, summary, textColor };
};

/**
 * Component to display the unified, combined list of Attendance and Incidents.
 */
const UnifiedEmployeeRecordList: React.FC<{ records: UnifiedRecord[], users: User[] }> = ({ records, users }) => {
    const userMap = useMemo(() => new Map(users.map(u => [u.id, u.name])), [users]);

    const calculateDuration = (entry: UnifiedRecord): string => {
        if (!entry.endTime) return entry.attendanceStatus === 'clocked_in' ? "In Progress" : 'N/A';
        if (!entry.startTime) return 'N/A';

        try {
            const start = new Date(`${entry.date}T${entry.startTime}:00`);
            const end = new Date(`${entry.date}T${entry.endTime}:00`);
            
            let totalMs = end.getTime() - start.getTime();

            if (totalMs < 0) return "Time Error";

            const totalHours = totalMs / (1000 * 60 * 60);
            return `${totalHours.toFixed(2)} hrs`; 

        } catch {
            return "Calc Error";
        }
    };

    return (
        <div className="space-y-4 pt-6">
            <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">Employee Records (Attendance & Incidents)</h2>
            {records.length === 0 ? (
                <p className="text-center text-gray-500 py-4 border rounded-lg bg-white">No records found for the selected filters.</p>
            ) : (
                <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Employee</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Dept/Plant</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Record Type</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Time In/Out</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Net Time/Details</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {records.map(record => {
                                const isIncident = record.type === 'Incident';
                                const { bgColor, borderColor, summary, textColor } = getIncidentStyles(record);
                                
                                return (
                                    <tr key={record.id} className={`hover:bg-gray-50 ${isIncident ? `${bgColor} border-l-4 ${borderColor.replace('border-', 'border-')}` : ''}`}>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.date}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">{userMap.get(record.userId) || 'N/A'}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">{record.department} / {record.plant}</td>
                                        
                                        {/* Record Type and Summary */}
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold">
                                            {isIncident ? 
                                                <span className={`text-xs font-bold ${textColor}`}>{summary}</span> : 
                                                'Attendance'
                                            }
                                        </td>
                                        
                                        {/* Time In/Out */}
                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {isIncident ? 'N/A' : `${record.startTime || '--'} - ${record.endTime || 'IN PROGRESS'}`}
                                        </td>

                                        {/* Net Time / Details */}
                                        <td className="px-4 py-4 text-sm text-gray-600 max-w-xs truncate">
                                            {isIncident ? 
                                                <span className="text-xs text-gray-800">{record.incidentDetails}</span> : 
                                                <span className="font-bold text-blue-700">{calculateDuration(record)}</span>
                                            }
                                        </td>
                                        
                                        {/* Status */}
                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                            {isIncident ? (
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${record.incidentStatus === 'Approved' ? 'bg-green-100 text-green-800' : record.incidentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                    {record.incidentStatus}
                                                </span>
                                            ) : (
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${record.attendanceStatus === 'clocked_in' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {record.attendanceStatus === 'clocked_in' ? 'Active' : 'Completed'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// =================================================================================
// 6. MAIN APPLICATION COMPONENT (HR Time Tracking Viewer)
// =================================================================================

const HRTimeTrackingViewer: React.FC<{ currentUser: User, allUsers: User[] }> = ({ currentUser, allUsers }) => {
    const [unifiedRecords, setUnifiedRecords] = useState<UnifiedRecord[]>([]); 
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<TimeEntryFilter>({});
    // searchTerm state and usage eliminated
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | undefined>(undefined); 

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);

        const currentFilter = selectedEmployeeId ? { ...filter, userId: selectedEmployeeId } : filter;

        try {
            // Fetch without searchTerm
            const [entries, incidents] = await Promise.all([
                fetchTimeEntriesForUser(currentFilter),
                fetchIncidentsForUser(currentFilter),
            ]);

            // 2. Unify and Map Data
            const combinedRecords: UnifiedRecord[] = [];

            entries.forEach(e => combinedRecords.push({
                id: e.id, userId: e.userId, date: e.date, type: 'Attendance',
                department: e.department, plant: e.plant,
                startTime: e.startTime, endTime: e.endTime, attendanceStatus: e.status,
            }));

            incidents.forEach(i => {
                const user = userMap.get(i.userId);
                combinedRecords.push({
                    id: i.id, userId: i.userId, date: i.date, type: 'Incident',
                    department: user?.department || 'Unknown', plant: user?.plant || 'Unknown',
                    incidentType: i.type, incidentDetails: i.details, incidentStatus: i.status,
                });
            });

            // 3. Sort by Date
            combinedRecords.sort((a, b) => {
                if (a.date !== b.date) return a.date.localeCompare(b.date);
                const timeA = a.startTime || '00:00';
                const timeB = b.startTime || '00:00';
                return timeA.localeCompare(timeB);
            });
            
            // 4. Manual Pagination 
            const totalRecords = combinedRecords.length;
            const calculatedTotalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
            const startIndex = (currentPage - 1) * pageSize;
            const paginatedRecords = combinedRecords.slice(startIndex, startIndex + pageSize);

            setUnifiedRecords(paginatedRecords);
            setTotalPages(calculatedTotalPages);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading data.');
            setUnifiedRecords([]); 
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [filter, currentPage, selectedEmployeeId]);

    useEffect(() => {
        loadData();
    }, [loadData]); 

    // Handlers
    const handleFilterChange = useCallback((f: TimeEntryFilter) => {
        setFilter(f);
        setCurrentPage(1); 
    }, []);

    // handleSearchChange eliminated

    const handleSelectEmployee = useCallback((userId: string | undefined) => {
        setSelectedEmployeeId(userId);
        setCurrentPage(1);
        setFilter({}); 
    }, []);

    const selectedEmployee = allUsers.find(u => u.id === selectedEmployeeId);

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8 font-sans antialiased">
            <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-6 sm:p-8">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-800 mb-6 text-center">HR Records Viewer 🏢</h1>
                
                <div className="p-6 bg-blue-50 rounded-xl shadow-inner mb-6">
                    <h2 className="text-xl font-bold text-blue-900 mb-4">Welcome, {currentUser.name} ({currentUser.role.toUpperCase()})</h2>
                    <EmployeeSelector 
                        users={allUsers} 
                        onSelectUser={handleSelectEmployee} 
                        selectedUserId={selectedEmployeeId} 
                    />
                    <p className="mt-4 text-sm text-gray-700">Viewing records for: <span className="font-semibold text-blue-600">{selectedEmployee?.name || 'All Employees'}</span></p>
                </div>
                
                <div className="mb-6">
                    <HRFilterAndSearch 
                        onFilterChange={handleFilterChange} 
                        // onSearchChange eliminated
                        selectedUserId={selectedEmployeeId}
                        allUsers={allUsers} 
                    />
                </div>

                {loading && (
                    <div className="flex justify-center items-center py-10">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
                        <p className="ml-4 text-gray-600">Loading records...</p>
                    </div>
                )}
                {error && <p className="text-red-500 text-center py-4">Error: {error}</p>}

                {!loading && !error && (
                    <div className="w-full">
                        <UnifiedEmployeeRecordList records={unifiedRecords} users={allUsers} />
                        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                    </div>
                )}
            </div>
        </div>
    );
};

// =================================================================================
// 7. APP WRAPPER (Demo)
// =================================================================================

const AppWrapper: React.FC = () => {
    const hrUser = mockUsers.find(u => u.role === 'hr') || mockUsers[0]; 

    return <HRTimeTrackingViewer currentUser={hrUser} allUsers={mockUsers} />;
};

export default AppWrapper;