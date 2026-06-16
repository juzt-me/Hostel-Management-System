import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2),
  role: z.enum(["STUDENT", "OWNER"]),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8),
});

export const studentProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  collegeName: z.string().optional(),
  department: z.string().optional(),
  emergencyContact: z.string().optional(),
});

export const propertySchema = z.object({
  name: z.string().min(3),
  description: z.string().min(20),
  type: z.enum(["HOSTEL", "PG", "CO_LIVING"]),
  gender: z.enum(["BOYS", "GIRLS", "CO_ED"]),
  areaId: z.string(),
  collegeId: z.string().optional(),
  address: z.string().min(5),
  latitude: z.number(),
  longitude: z.number(),
  distanceFromCollege: z.number().optional(),
  amenityIds: z.array(z.string()).optional(),
});

export const roomSchema = z.object({
  propertyId: z.string(),
  roomNumber: z.string(),
  type: z.enum(["SINGLE", "DOUBLE", "TRIPLE"]),
  totalBeds: z.number().int().min(1),
  availableBeds: z.number().int().min(0),
  pricePerMonth: z.number().min(0),
  securityDeposit: z.number().min(0),
  isAC: z.boolean().default(false),
  hasAttachedBath: z.boolean().default(false),
});

export const bookingSchema = z.object({
  propertyId: z.string(),
  roomId: z.string(),
  checkInDate: z.string(),
  durationMonths: z.number().int().min(1).max(12),
});

export const reviewSchema = z.object({
  propertyId: z.string(),
  overallRating: z.number().int().min(1).max(5),
  foodRating: z.number().int().min(1).max(5).optional(),
  cleanlinessRating: z.number().int().min(1).max(5).optional(),
  securityRating: z.number().int().min(1).max(5).optional(),
  wifiRating: z.number().int().min(1).max(5).optional(),
  staffRating: z.number().int().min(1).max(5).optional(),
  roomRating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
});

export const cartItemSchema = z.object({
  propertyId: z.string(),
  roomId: z.string().optional(),
  durationMonths: z.number().int().min(1).default(1),
  checkInDate: z.string().optional(),
});

export const roommateSchema = z.object({
  college: z.string().optional(),
  department: z.string().optional(),
  language: z.string().optional(),
  foodPreference: z.enum(["VEG", "NON_VEG", "BOTH"]).optional(),
  studySchedule: z.enum(["EARLY_BIRD", "NIGHT_OWL", "FLEXIBLE"]).optional(),
  sleepSchedule: z.enum(["EARLY", "LATE", "FLEXIBLE"]).optional(),
});
