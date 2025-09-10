export type Role = "admin" | "staff" | "student" | "indent-admin" | "parent";

export interface StaffDetails {
    employeeId: string;
    firstName: string;
    lastName: string;
    emailID: string;
    mobileNumber: string;
    staffGroup: string;
}

export interface StudentDetails {
    studentId: string;
    firstName: string;
    lastName: string;
    studentEmail: string;
}

export interface ParentDetails {
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber?: string;
}


export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  lastSeen?: Date;
  // For students, their unique ID
  studentId?: string;
  // For students and staff, their assigned classes
  classIds?: string[];
  // For staff, if they can post announcements
  canPostAnnouncements?: boolean;
  // For detailed user forms
  details?: {
    staffDetails?: StaffDetails;
    studentDetails?: StudentDetails;
    parentDetails?: ParentDetails;
  };
  // Optional password for user creation
  password?: string;
  isDeleted?: boolean;
};

export type EventCategory = {
  id: string;
  name: string;
  color: string; // e.g., hex code #RRGGBB
};

export type EventAudience = 'school' | 'staff';

export type SchoolEvent = {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  categoryId: string;
  createdBy: string; // User ID
  createdAt: Date; // Add this to track when events are created
  audience: EventAudience;
};

export type AnnouncementTargetType = "school" | "grade" | "department" | "staff";
export type Department = "EYP - PC" | "EYP - SMC" | "PYP" | "MYP" | "DP";
export type AnnouncementCategory = "Academics" | "Sports" | "Events" | "General" | "IT";

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  authorAvatar?: string;
  createdAt: Date;
  targetType: AnnouncementTargetType;
  targetValues?: string[]; // Grade levels or department names
  category: AnnouncementCategory;
};

export type SchoolClass = {
    id: string;
    name: string;
    description?: string;
    teacherId: string | null;
    studentIds: string[];
    grade?: string; // e.g., "Grade 10"
    department: Department;
}

export type MealType = "Morning Snack" | "Lunch" | "Afternoon Snack" | "Special";

export type Meal = {
    id: string;
    type: MealType | string;
    description: string;
    icon: string;
};

export type CafeteriaMenu = {
    date: Date;
    meals: Meal[];
};

export type SchoolPolicy = {
    id: string;
    title: string;
    category: string;
    description: string;
    iframeEmbedCode: string;
    visible: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export type TicketStatus = 'Open' | 'In Progress' | 'Closed';
export type TicketCategory = 'Profile Change Request' | 'Technical Support' | 'General Inquiry';

export type SupportTicket = {
  id: string;
  ticketId: string; // User-facing ID e.g., TCK-001
  subject: string;
  category: TicketCategory;
  description: string;
  status: TicketStatus;
  submittedById: string;
  submittedByName: string;
  submittedByAvatar: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedById?: string;
};

export type Notification = {
    id: string;
    title: string;
    description: string;
    createdAt: Date;
    read: boolean;
    link?: string;
    type: 'announcement' | 'event';
};

// Indent Management System Types
export type StockCategory = string;
export type StockUnit = string;
export type StockLocation = string;

export interface StockItem {
    id: string;
    itemName: string;
    unit: StockUnit;
    availableQuantity: number;
    lowStockThreshold: number;
    category: StockCategory;
    location: StockLocation;
    createdBy: string;
    createdAt: Date;
    lastUpdatedBy: string;
    lastUpdatedAt: Date;
}

export type IndentItemStatus = 'pending' | 'approved' | 'partially-approved' | 'rejected' | 'packed' | 'completed';
export type IndentStatus = 'pending' | 'approved' | 'partially-approved' | 'rejected' | 'packed' | 'completed';

export interface IndentItem {
    itemId: string; // 'other' for custom items
    itemName: string;
    quantity: number;
    approvedQuantity?: number;
    unit: StockUnit | string;
    status: IndentItemStatus;
}

export interface IndentOrder {
    id: string;
    orderId: string; // User-facing ID e.g., IND-001
    teacherId: string;
    items: IndentItem[];
    status: IndentStatus;
    notes?: string;
    createdAt: Date;
    approvedBy?: string;
    approvedAt?: Date;
    rejectedAt?: Date; // For timeline tracking
    packedBy?: string;
    packedAt?: Date;
    completedAt?: Date;
}

export interface CartItem {
    itemId: string;
    itemName: string;
    quantity: number;
    unit: string;
}

export type SpecialRequestStatus = {
    isEnabled: boolean;
    message?: string;
};
