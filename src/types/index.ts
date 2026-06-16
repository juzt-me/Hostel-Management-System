export type Role = "STUDENT" | "OWNER" | "ADMIN";
export type PropertyType = "HOSTEL" | "PG" | "CO_LIVING";
export type GenderType = "BOYS" | "GIRLS" | "CO_ED";
export type RoomType = "SINGLE" | "DOUBLE" | "TRIPLE";
export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}

export interface PropertyFilters {
  type?: PropertyType;
  gender?: GenderType;
  areaId?: string;
  collegeId?: string;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  isAC?: boolean;
  hasFood?: boolean;
  hasWifi?: boolean;
  hasParking?: boolean;
  hasLaundry?: boolean;
  hasAttachedBath?: boolean;
  distanceKm?: number;
  sortBy?: "price_asc" | "price_desc" | "rating" | "popular" | "newest";
  search?: string;
  page?: number;
  limit?: number;
}

export interface BookingTotal {
  totalRent: number;
  securityDeposit: number;
  serviceCharge: number;
  gst: number;
  grandTotal: number;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
