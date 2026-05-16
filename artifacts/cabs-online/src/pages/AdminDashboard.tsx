/**
 * AdminDashboard.tsx
 * 
 * Admin interface to view and manage bookings. It filters for urgent bookings
 * by default or allows searching by a specific reference number. Admins can
 * assign available drivers to unassigned bookings using a dialog modal.
 */
import { useState, useEffect } from "react";
import { format, parse, isBefore } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getBookings, getDrivers, updateBooking, updateDriver } from "@/lib/storage";
import { Booking, Driver } from "@/types";

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [searchRef, setSearchRef] = useState("");
  const [searchError, setSearchError] = useState("");
  
  // Modal state
  const [assignBooking, setAssignBooking] = useState<Booking | null>(null);

  // Load data on mount and after changes
  const loadData = () => {
    setBookings(getBookings());
    setDrivers(getDrivers());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter bookings based on search or "urgent" rules
  const getFilteredBookings = () => {
    if (!searchRef) {
      // Urgent: unassigned AND within 2 hours
      const now = new Date();
      const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      
      return bookings.filter(b => {
        if (b.status !== "unassigned") return false;
        const pickupDateTime = new Date(`${b.pickupDate}T${b.pickupTime}`);
        return isBefore(pickupDateTime, twoHoursFromNow) && isBefore(now, pickupDateTime) || isBefore(pickupDateTime, now);
      });
    }

    return bookings.filter(b => b.referenceNumber === searchRef);
  };

  // Handle search input change and validation
  const handleSearch = (value: string) => {
    const uppercaseValue = value.toUpperCase();
    setSearchRef(uppercaseValue);
    
    if (uppercaseValue && !/^BRN\d{5}$/.test(uppercaseValue)) {
      setSearchError("Invalid format. Use BRN followed by 5 digits (e.g. BRN00001)");
    } else {
      setSearchError("");
    }
  };

  // Handle assigning a driver
  const handleAssignDriver = (driverId: string) => {
    if (!assignBooking) return;
    
    const driver = drivers.find(d => d.driverId === driverId);
    if (!driver) return;

    // Update booking
    const updatedBooking = { ...assignBooking, status: "assigned" as const, assignedDriver: driverId };
    updateBooking(updatedBooking);
    
    // Update driver
    const updatedDriver = { ...driver, status: "Busy" as const };
    updateDriver(updatedDriver);

    // Refresh state
    loadData();
    setAssignBooking(null);
  };

  const filteredBookings = getFilteredBookings();
  const availableDrivers = drivers.filter(d => d.status === "Available");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage taxi bookings and driver assignments.</p>
        </div>
        
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search booking (e.g. BRN00001)"
            value={searchRef}
            onChange={(e) => handleSearch(e.target.value)}
            data-testid="input-search-ref"
          />
          {searchError && <p className="text-sm text-destructive mt-1">{searchError}</p>}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {searchRef ? "Search Results" : "Urgent Bookings (Within 2 Hours)"}
          </CardTitle>
          <CardDescription>
            {searchRef && !searchError && filteredBookings.length === 0 
              ? `No booking found for ${searchRef}`
              : `${filteredBookings.length} booking(s) found`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Pickup Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                      No bookings to display.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => (
                    <TableRow key={booking.referenceNumber} data-testid={`row-booking-${booking.referenceNumber}`}>
                      <TableCell className="font-medium">{booking.referenceNumber}</TableCell>
                      <TableCell>{booking.customerName}</TableCell>
                      <TableCell>{booking.phone}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <span className="font-medium">{booking.pickupSuburb}</span>
                          <span className="text-muted-foreground mx-1">→</span>
                          <span>{booking.destinationSuburb}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{format(parse(booking.pickupDate, 'yyyy-MM-dd', new Date()), 'MMM d, yyyy')}</div>
                          <div className="text-muted-foreground">{booking.pickupTime}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={booking.status === "assigned" ? "default" : "secondary"}
                               className={booking.status === "assigned" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-500 hover:bg-amber-600 text-white"}>
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{booking.assignedDriver || "-"}</TableCell>
                      <TableCell className="text-right">
                        {booking.status === "unassigned" && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setAssignBooking(booking)}
                            data-testid={`button-assign-${booking.referenceNumber}`}
                          >
                            Assign Driver
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assign Driver Dialog */}
      <Dialog open={!!assignBooking} onOpenChange={(open) => !open && setAssignBooking(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Assign Driver</DialogTitle>
            <DialogDescription>
              Select an available driver for booking {assignBooking?.referenceNumber}
            </DialogDescription>
          </DialogHeader>
          
          <div className="rounded-md border mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Car Model</TableHead>
                  <TableHead>Suburb</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableDrivers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                      No drivers are currently available.
                    </TableCell>
                  </TableRow>
                ) : (
                  availableDrivers.map((driver) => (
                    <TableRow key={driver.driverId}>
                      <TableCell className="font-medium">{driver.driverId}</TableCell>
                      <TableCell>{driver.name}</TableCell>
                      <TableCell>{driver.carModel}</TableCell>
                      <TableCell>{driver.suburb}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          size="sm" 
                          onClick={() => handleAssignDriver(driver.driverId)}
                          data-testid={`button-select-driver-${driver.driverId}`}
                        >
                          Assign
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
