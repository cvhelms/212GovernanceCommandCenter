
export enum AttendanceStatus {
  PRESENT = 'Present',
  ABSENT = 'Absent',
  SUBSTITUTE = 'Substitute',
  LATE = 'Late'
}

export enum ReferralType {
  INSIDE = 'Inside (Member to Member)',
  OUTSIDE = 'Outside (Member to External)'
}

export type ReferralStatus = 'New' | 'In Progress' | 'Closed Business' | 'Dead';

export interface ArchivalRecord {
  date: string;
  category: string;
  reason: string;
}

export type ApplicationStatus = 'Applied' | 'GC BizChat Complete' | 'Interview Complete' | 'Approved' | 'Declined';

// ===== NEW UNIFIED GUEST LIFECYCLE TYPES =====

export type GuestLifecycleStage = 'guest' | 'applicant' | 'member';
export type GuestFollowUpStatus = 'Pending' | 'Contacted' | 'Active Applicant' | 'Member' | 'Former Member';

export interface GuestVisit {
  id: string;
  date: string;
  invitedByMemberId: string;
}

export interface ApplicationRecord {
  id: string;
  appliedDate: string;
  sponsoredByMemberId: string;
  status: ApplicationStatus;
  declinedDate?: string;
  declinedReason?: string;
  approvedDate?: string;
  inductedDate?: string;
  inductedAsMemberId?: string;
}

export interface MembershipRecord {
  id: string;
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Terminated';
  terminationDate?: string;
  terminationCategory?: string;
  terminationReason?: string;
  sponsoredByMemberId?: string;
  isGoverningCommittee?: boolean;
}

export interface Guest {
  id: string;

  // === Stage 1: Basic Guest Info ===
  name: string;
  phone: string;
  email: string;
  profession: string;

  // === Visit Tracking ===
  visits: GuestVisit[];
  firstVisitDate: string;
  lastVisitDate: string;
  originalInviterMemberId: string;

  // === Stage 2: Applicant Data (added when they apply) ===
  lifecycleStage: GuestLifecycleStage;
  applicationHistory: ApplicationRecord[];
  activeApplicationId?: string;
  mailingAddress?: string;
  birthMonthYear?: string;

  // === Stage 3: Member Reference ===
  activeMembershipId?: string;
  membershipHistory: MembershipRecord[];

  // === Status ===
  followUpStatus: GuestFollowUpStatus;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

// ===== LEGACY TYPES (for migration compatibility) =====

/** @deprecated Use ApplicationRecord embedded in Guest instead */
export interface Application {
  id: string;
  name: string;
  dob?: string;
  address: string;
  companyName: string;
  professionalClassification: string;
  email: string;
  phone: string;
  appliedDate: string;
  status: ApplicationStatus;
  sponsoredByMemberId?: string;
  notes?: string;
  declineDate?: string;
  previousStatus?: ApplicationStatus;
  // Lifecycle tracking
  sourceVisitorId?: string;           // Links to original visitor record
  originalInviterMemberId?: string;   // Who first invited them as a visitor
  firstVisitDate?: string;            // When they first visited
  inductedAsMemberId?: string;        // Links to member record when inducted
  inductionDate?: string;             // When they were inducted
}

export interface Member {
  id: string;
  guestId?: string;  // Links back to unified Guest record (new)
  name: string;
  dob?: string;
  address: string;
  companyName?: string;  // Made optional - not always needed
  professionalClassification: string;
  email: string;
  phone: string;
  birthMonthYear?: string;  // New: optional birth month/year
  memberSince: string;
  renewalDate: string;
  status: 'Active' | 'Inactive';
  sponsoredByMemberId?: string;
  archivalReason?: string;
  archivalCategory?: string;
  archivalDate?: string;
  archivalHistory?: ArchivalRecord[];
  isGoverningCommittee?: boolean;
  // Lifecycle tracking (legacy - kept for backward compatibility)
  sourceApplicationId?: string;
  sourceVisitorId?: string;
  originalInviterMemberId?: string;
  firstVisitDate?: string;
  appliedDate?: string;
}

export interface Referral {
  id: string;
  date: string;
  fromMemberId: string;
  toMemberId: string;
  prospectName: string;
  type: ReferralType;
  status: ReferralStatus;
  statusUpdateDate?: string;
  needsRevenue?: boolean;
  value?: number;
}

/** @deprecated Use Guest with GuestVisit[] instead */
export interface Visitor {
  id: string;
  date: string;
  name: string;
  dob?: string;
  phone: string;
  email: string;
  professionalClassification: string;
  companyName: string;
  invitedByMemberId: string;
  followUpStatus: 'Contacted' | 'Pending' | 'Applied' | 'Member';
  isFirstVisit?: boolean;
  // Lifecycle tracking
  convertedToApplicationId?: string;
  convertedToMemberId?: string;
}

export interface Attendance {
  id: string;
  date: string;
  memberId: string;
  status: AttendanceStatus;
  subName?: string;
}

export interface RevenueRecord {
  id: string;
  date: string;
  referralId: string;
  amount: number;
  memberId: string;
}

export interface BizChat {
  id: string;
  date: string;
  member1Id: string;
  member2Id: string;
}

export interface GratitudeIncentive {
  id: string;
  date: string;
  fromMemberId: string;
  toMemberId?: string;
  amount: number;
  type: 'Corporate' | 'Member';
}

export interface Testimonial {
  id: string;
  date: string;
  fromMemberId: string;
  toMemberId: string;
  notes: string;
}

export type MeetingStatus = 'Normal' | 'Cancelled' | 'Attendance Excused';

export interface MeetingDraft {
  id: string;
  date: string;
  time: string;
  lastSaved: string;
  status: 'Draft' | 'Finalized';
  meetingStatus?: MeetingStatus;
  justification?: string;
  data: {
    attendance: Record<string, { status: AttendanceStatus; subName?: string }>;
    visitors: Partial<Visitor>[];  // Legacy - kept for backward compatibility
    guests?: Partial<Guest>[];     // New unified guest records
    referrals: Partial<Referral>[];
    gratitude: Record<string, { corporate: number; member: number }>;
    bizChatCounts: Record<string, number>;
    inductedMemberIds: string[];
    applications?: Partial<Application>[];  // Legacy
    revenueData?: Record<string, number>;
  };
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'super-admin';
}
