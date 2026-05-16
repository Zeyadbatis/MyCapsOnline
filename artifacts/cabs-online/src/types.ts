export type BookingStatus = "unassigned" | "assigned";

export interface Booking {
  referenceNumber: string;
  customerName: string;
  phone: string;
  unitNumber?: string;
  streetNumber: string;
  streetName: string;
  pickupSuburb: string;
  destinationSuburb: string;
  pickupDate: string; // ISO date string
  pickupTime: string; // "HH:mm"
  status: BookingStatus;
  assignedDriver: string | null;
  createdAt: string; // ISO timestamp
}

export type DriverStatus = "Available" | "Busy";

export interface Driver {
  driverId: string;
  name: string;
  phone: string;
  carModel: string;
  suburb: string;
  status: DriverStatus;
}
