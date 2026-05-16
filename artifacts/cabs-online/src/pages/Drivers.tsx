/**
 * Drivers.tsx
 * 
 * Directory page showing all drivers. Includes multiple filters that
 * apply simultaneously: driver ID, name, suburb, and availability status.
 */
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getDrivers } from "@/lib/storage";
import { Driver } from "@/types";

export default function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  
  // Filters
  const [searchId, setSearchId] = useState("");
  const [searchName, setSearchName] = useState("");
  const [searchSuburb, setSearchSuburb] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    setDrivers(getDrivers());
  }, []);

  // Apply all filters
  const filteredDrivers = drivers.filter(driver => {
    const matchId = driver.driverId.toLowerCase().includes(searchId.toLowerCase());
    const matchName = driver.name.toLowerCase().includes(searchName.toLowerCase());
    const matchSuburb = driver.suburb.toLowerCase().includes(searchSuburb.toLowerCase());
    const matchStatus = filterStatus === "All" || driver.status === filterStatus;
    
    return matchId && matchName && matchSuburb && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Driver Directory</h1>
        <p className="text-muted-foreground">View and filter all registered drivers.</p>
      </div>

      <Card>
        <CardHeader className="pb-4 border-b">
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search-id">Driver ID</Label>
              <Input 
                id="search-id"
                placeholder="e.g. D001" 
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                data-testid="input-filter-id"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-name">Name</Label>
              <Input 
                id="search-name"
                placeholder="e.g. John" 
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                data-testid="input-filter-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-suburb">Suburb</Label>
              <Input 
                id="search-suburb"
                placeholder="e.g. Sydney CBD" 
                value={searchSuburb}
                onChange={(e) => setSearchSuburb(e.target.value)}
                data-testid="input-filter-suburb"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="filter-status">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger id="filter-status" data-testid="select-filter-status">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Busy">Busy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Drivers List</CardTitle>
          <CardDescription>
            Showing {filteredDrivers.length} of {drivers.length} drivers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Car Model</TableHead>
                  <TableHead>Suburb</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDrivers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                      No drivers match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDrivers.map((driver) => (
                    <TableRow key={driver.driverId} data-testid={`row-driver-${driver.driverId}`}>
                      <TableCell className="font-medium">{driver.driverId}</TableCell>
                      <TableCell>{driver.name}</TableCell>
                      <TableCell>{driver.phone}</TableCell>
                      <TableCell>{driver.carModel}</TableCell>
                      <TableCell>{driver.suburb}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={driver.status === "Available" ? "default" : "secondary"}
                          className={driver.status === "Available" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                        >
                          {driver.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
