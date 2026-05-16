/**
 * TrackBooking.tsx
 * 
 * Customer-facing page to track the status of a specific booking using its
 * reference number. Validates the input format and fetches the booking from
 * localStorage to display its details and assignment status.
 */
import { useState, useEffect } from "react";
import { format, parse } from "date-fns";
import { Search, MapPin, Clock, User, Car } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getBookings, getDrivers } from "@/lib/storage";
import { Booking, Driver } from "@/types";

export default function TrackBooking() {
  const [searchRef, setSearchRef] = useState("");
  const [searchError, setSearchError] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [assignedDriver, setAssignedDriver] = useState<Driver | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Handle searching for a booking
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    const uppercaseRef = searchRef.toUpperCase();
    setSearchRef(uppercaseRef);
    setHasSearched(true);
    setBooking(null);
    setAssignedDriver(null);

    if (!uppercaseRef || !/^BRN\d{5}$/.test(uppercaseRef)) {
      setSearchError("Please enter a valid reference number (e.g. BRN00001)");
      return;
    }

    setSearchError("");
    
    const bookings = getBookings();
    const foundBooking = bookings.find(b => b.referenceNumber === uppercaseRef);
    
    if (foundBooking) {
      setBooking(foundBooking);
      if (foundBooking.assignedDriver) {
        const drivers = getDrivers();
        setAssignedDriver(drivers.find(d => d.driverId === foundBooking.assignedDriver) || null);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 mt-4">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Track Your Ride</h1>
        <p className="text-muted-foreground">Enter your booking reference number to check the status.</p>
      </div>

      <Card className="shadow-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Enter Reference Number (e.g. BRN00001)"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                className="h-12 text-lg"
                data-testid="input-track-ref"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-8" data-testid="button-track-search">
              <Search className="mr-2 h-5 w-5" />
              Track
            </Button>
          </form>
          {searchError && (
            <p className="text-destructive text-sm mt-3" data-testid="error-track-format">{searchError}</p>
          )}
        </CardContent>
      </Card>

      {hasSearched && !searchError && !booking && (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="pt-6 pb-6 text-center text-muted-foreground">
            <p data-testid="error-track-not-found">No booking found for this reference number.</p>
          </CardContent>
        </Card>
      )}

      {booking && (
        <Card className="overflow-hidden border-primary/20 shadow-lg">
          <div className={`h-2 ${booking.status === "assigned" ? "bg-emerald-500" : "bg-amber-500"}`} />
          <CardHeader className="pb-4">
            <div className="flex justify-between items-start">
              <div>
                <CardDescription>Booking Reference</CardDescription>
                <CardTitle className="text-2xl mt-1">{booking.referenceNumber}</CardTitle>
              </div>
              <Badge 
                variant={booking.status === "assigned" ? "default" : "secondary"}
                className={`text-sm px-3 py-1 ${booking.status === "assigned" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-500 hover:bg-amber-600 text-white"}`}
              >
                {booking.status === "assigned" ? "Driver Assigned" : "Waiting for Driver"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Status Message Panel */}
            <div className={`rounded-lg p-4 ${booking.status === "assigned" ? "bg-emerald-50 text-emerald-900 border border-emerald-100" : "bg-amber-50 text-amber-900 border border-amber-100"}`}>
              {booking.status === "unassigned" ? (
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p>Your booking has been received and is waiting for driver assignment.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 font-medium">
                    <Car className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p>Your taxi has been assigned.</p>
                  </div>
                  {assignedDriver && (
                    <div className="grid grid-cols-2 gap-4 mt-2 pt-3 border-t border-emerald-200/50">
                      <div>
                        <p className="text-xs text-emerald-700 uppercase tracking-wider font-semibold">Driver</p>
                        <p className="font-medium">{assignedDriver.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-emerald-700 uppercase tracking-wider font-semibold">Vehicle</p>
                        <p className="font-medium">{assignedDriver.carModel}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-emerald-700 uppercase tracking-wider font-semibold">Estimated Arrival</p>
                        <p className="font-medium">Approximately 15 minutes</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Booking Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <User className="w-4 h-4" /> Passenger
                </div>
                <p className="pl-6">{booking.customerName}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <Clock className="w-4 h-4" /> Pickup Time
                </div>
                <p className="pl-6">
                  {format(parse(booking.pickupDate, 'yyyy-MM-dd', new Date()), 'MMMM d, yyyy')} at {booking.pickupTime}
                </p>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  <MapPin className="w-4 h-4" /> Route
                </div>
                <div className="pl-6 space-y-2 mt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Pickup</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.unitNumber ? `${booking.unitNumber}/` : ""}{booking.streetNumber} {booking.streetName}, {booking.pickupSuburb}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full border-2 border-primary mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Dropoff</p>
                      <p className="text-sm text-muted-foreground">{booking.destinationSuburb}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
