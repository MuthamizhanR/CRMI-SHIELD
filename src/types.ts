import { Timestamp } from "firebase/firestore";

export type Role = "intern" | "comm" | "rep" | "admin";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  avatarEmoji?: string;
}

export type TicketCategory =
  | "Safety & Security"
  | "Infrastructure & Amenities"
  | "Stipend & Admin"
  | "Academics / Scut Work"
  | "Toxicity / Harassment"
  | "Hardware Down"
  | "Delayed Task Assignment"
  | "Inter-Departmental Block"
  | "Shift Violation";

export type TicketSeverity = "Routine" | "Code Red";
export type TicketStatus = "Open" | "Under Review" | "Raised to Admin" | "Resolved" | "Closed";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  department: string;
  location: string;
  isAnonymous: boolean;
  authorId: string;
  authorName: string;
  severity: TicketSeverity;
  status: TicketStatus;
  upvotes: number;
  upvotedBy: string[]; // array of userIds
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Specific fields
  misallocatedTo?: string; // e.g. DRL, Nursing, Junior Resident
  brokenItem?: string;
  delayedTaskTime?: string; // string representation of time
  shiftStart?: string;
  shiftEnd?: string;
}

export interface Comment {
  id: string;
  ticketId: string;
  content: string;
  authorId: string;
  authorName: string;
  isAnonymous: boolean;
  isOfficialResponse: boolean;
  createdAt: Timestamp;
}

export interface ChatMessage {
  id: string;
  department: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Timestamp;
  isAnonymous: boolean;
}
