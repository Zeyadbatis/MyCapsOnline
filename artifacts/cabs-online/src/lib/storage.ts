import { Booking, Driver } from "../types";

const BOOKINGS_KEY = "cabsOnline_bookings";
const DRIVERS_KEY = "cabsOnline_drivers";

export function initializeStorage() {
  const existingDrivers = localStorage.getItem(DRIVERS_KEY);
  if (!existingDrivers) {
    const initialDrivers: Driver[] = [
      { driverId: "D001", name: "James Carter", phone: "0411111111", carModel: "Toyota Camry", suburb: "Sydney CBD", status: "Available" },
      { driverId: "D002", name: "Maria Lopez", phone: "0422222222", carModel: "Honda Accord", suburb: "Parramatta", status: "Available" },
      { driverId: "D003", name: "David Chen", phone: "0433333333", carModel: "Ford Falcon", suburb: "Chatswood", status: "Available" },
      { driverId: "D004", name: "Sarah Kim", phone: "0444444444", carModel: "Hyundai Sonata", suburb: "Bondi", status: "Busy" },
      { driverId: "D005", name: "Tom Williams", phone: "0455555555", carModel: "Mazda 6", suburb: "Newtown", status: "Available" }
    ];
    localStorage.setItem(DRIVERS_KEY, JSON.stringify(initialDrivers));
  }

  const existingBookings = localStorage.getItem(BOOKINGS_KEY);
  if (!existingBookings) {
    const now = new Date();
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const initialBookings: Booking[] = [
      {
        referenceNumber: "BRN00001",
        customerName: "John Smith",
        phone: "0412345678",
        unitNumber: "",
        streetNumber: "10",
        streetName: "Oak St",
        pickupSuburb: "Parramatta",
        destinationSuburb: "Sydney CBD",
        pickupDate: twoHoursFromNow.toISOString().split("T")[0],
        pickupTime: `${String(twoHoursFromNow.getHours()).padStart(2, '0')}:${String(twoHoursFromNow.getMinutes()).padStart(2, '0')}`,
        status: "unassigned",
        assignedDriver: null,
        createdAt: now.toISOString()
      },
      {
        referenceNumber: "BRN00002",
        customerName: "Emily Brown",
        phone: "0498765432",
        unitNumber: "",
        streetNumber: "5",
        streetName: "Elm Ave",
        pickupSuburb: "Chatswood",
        destinationSuburb: "North Sydney",
        pickupDate: yesterday.toISOString().split("T")[0],
        pickupTime: "14:30",
        status: "assigned",
        assignedDriver: "D001",
        createdAt: yesterday.toISOString()
      }
    ];
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(initialBookings));
  }
}

export function getBookings(): Booking[] {
  const data = localStorage.getItem(BOOKINGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getDrivers(): Driver[] {
  const data = localStorage.getItem(DRIVERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveBooking(booking: Booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

export function updateBooking(updatedBooking: Booking) {
  const bookings = getBookings();
  const index = bookings.findIndex(b => b.referenceNumber === updatedBooking.referenceNumber);
  if (index !== -1) {
    bookings[index] = updatedBooking;
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }
}

export function updateDriver(updatedDriver: Driver) {
  const drivers = getDrivers();
  const index = drivers.findIndex(d => d.driverId === updatedDriver.driverId);
  if (index !== -1) {
    drivers[index] = updatedDriver;
    localStorage.setItem(DRIVERS_KEY, JSON.stringify(drivers));
  }
}

export function generateNextReferenceNumber(): string {
  const bookings = getBookings();
  if (bookings.length === 0) return "BRN00001";
  
  const highestNum = bookings.reduce((max, booking) => {
    const num = parseInt(booking.referenceNumber.replace("BRN", ""), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  
  return `BRN${String(highestNum + 1).padStart(5, '0')}`;
}
