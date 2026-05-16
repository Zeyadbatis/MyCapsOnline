/**
 * BookTaxi.tsx
 *
 * This page allows customers to book a taxi. It contains a form with validation
 * for customer details, pickup address, and pickup date/time. Validated bookings
 * are saved to localStorage.
 *
 * After a successful booking, customers can download a PDF confirmation receipt.
 */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, isBefore, parse } from "date-fns";
import jsPDF from "jspdf";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { saveBooking, generateNextReferenceNumber } from "@/lib/storage";

const formSchema = z.object({
  customerName: z.string().min(1, "Name is required"),
  phone: z.string().regex(/^\d{10,12}$/, "Phone must be 10-12 digits"),
  unitNumber: z.string().optional(),
  streetNumber: z.string().min(1, "Street number is required"),
  streetName: z.string().min(1, "Street name is required"),
  pickupSuburb: z.string().min(1, "Pickup suburb is required"),
  destinationSuburb: z.string().min(1, "Destination suburb is required"),
  pickupDate: z.string().min(1, "Date is required"),
  pickupTime: z.string().min(1, "Time is required"),
}).superRefine((data, ctx) => {
  if (data.pickupDate && data.pickupTime) {
    const pickupDateTime = new Date(`${data.pickupDate}T${data.pickupTime}`);
    if (isBefore(pickupDateTime, new Date())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pickup date and time cannot be in the past",
        path: ["pickupTime"],
      });
    }
  }
});

type FormValues = z.infer<typeof formSchema>;

// Type for the data displayed on the confirmation screen
type SuccessData = {
  referenceNumber: string;
  customerName: string;
  phone: string;
  unitNumber?: string;
  streetNumber: string;
  streetName: string;
  pickupSuburb: string;
  destinationSuburb: string;
  pickupDate: string;
  pickupTime: string;
};

/**
 * downloadConfirmationPDF
 *
 * Generates and downloads a PDF booking confirmation receipt using jsPDF.
 * The receipt includes the booking reference, customer details, address,
 * and pickup schedule in a clean, printable layout.
 */
function downloadConfirmationPDF(data: SuccessData) {
  const doc = new jsPDF();

  const formattedDate = format(
    parse(data.pickupDate, "yyyy-MM-dd", new Date()),
    "MMMM d, yyyy"
  );

  const address = [
    data.unitNumber ? `Unit ${data.unitNumber}, ` : "",
    `${data.streetNumber} ${data.streetName}`,
  ].join("");

  // --- Header ---
  doc.setFillColor(37, 99, 235); // primary blue
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("CabsOnline", 14, 13);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Booking Confirmation Receipt", 14, 22);

  // --- Reference banner ---
  doc.setFillColor(240, 249, 255);
  doc.rect(0, 28, 210, 20, "F");
  doc.setTextColor(30, 64, 175);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`Reference Number: ${data.referenceNumber}`, 14, 42);

  // --- Section helper ---
  let y = 62;
  const lineHeight = 8;

  function sectionTitle(title: string) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 64, 175);
    doc.text(title, 14, y);
    doc.setDrawColor(219, 234, 254);
    doc.line(14, y + 1, 196, y + 1);
    y += lineHeight;
  }

  function row(label: string, value: string) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(label, 14, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(value, 80, y);
    y += lineHeight;
  }

  // --- Passenger details ---
  sectionTitle("Passenger Details");
  row("Name:", data.customerName);
  row("Phone:", data.phone);
  y += 4;

  // --- Trip details ---
  sectionTitle("Trip Details");
  row("Pickup Address:", address);
  row("Pickup Suburb:", data.pickupSuburb);
  row("Destination:", data.destinationSuburb);
  row("Pickup Date:", formattedDate);
  row("Pickup Time:", data.pickupTime);
  y += 4;

  // --- Status ---
  sectionTitle("Booking Status");
  row("Status:", "Unassigned — awaiting driver");
  y += 4;

  // --- Footer note ---
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Please keep this reference number. You can track your booking at CabsOnline > Track Booking.",
    14,
    y
  );
  y += 6;
  doc.text(
    `Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}`,
    14,
    y
  );

  doc.save(`CabsOnline-${data.referenceNumber}.pdf`);
}

export default function BookTaxi() {
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      unitNumber: "",
      streetNumber: "",
      streetName: "",
      pickupSuburb: "",
      destinationSuburb: "",
      pickupDate: "",
      pickupTime: "",
    },
  });

  // Handle form submission — validate, save to localStorage, show confirmation
  function onSubmit(data: FormValues) {
    const referenceNumber = generateNextReferenceNumber();

    saveBooking({
      referenceNumber,
      ...data,
      status: "unassigned",
      assignedDriver: null,
      createdAt: new Date().toISOString(),
    });

    // Store all fields so the confirmation card and PDF have full details
    setSuccessData({ referenceNumber, ...data });
  }

  if (successData) {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <Card className="border-green-200">
          <CardHeader className="bg-green-50 border-b border-green-100 pb-4">
            <CardTitle className="text-green-800">Booking Confirmed!</CardTitle>
            <CardDescription className="text-green-700">
              Your taxi booking has been successfully created.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Reference Number</p>
                <p className="text-2xl font-bold text-primary" data-testid="success-reference">
                  {successData.referenceNumber}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Pickup Date</p>
                  <p className="font-medium" data-testid="success-date">
                    {format(parse(successData.pickupDate, "yyyy-MM-dd", new Date()), "MMMM d, yyyy")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pickup Time</p>
                  <p className="font-medium" data-testid="success-time">{successData.pickupTime}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Pickup Suburb</p>
                  <p className="font-medium">{successData.pickupSuburb}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Destination</p>
                  <p className="font-medium">{successData.destinationSuburb}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Pickup Address</p>
                <p className="font-medium">
                  {successData.unitNumber ? `Unit ${successData.unitNumber}, ` : ""}
                  {successData.streetNumber} {successData.streetName}
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {/* Download PDF button — generates a confirmation receipt */}
                <Button
                  variant="outline"
                  onClick={() => downloadConfirmationPDF(successData)}
                  data-testid="button-download-pdf"
                >
                  Download PDF Receipt
                </Button>

                <Button
                  onClick={() => {
                    setSuccessData(null);
                    form.reset();
                  }}
                  data-testid="button-book-another"
                >
                  Book Another Taxi
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-4">
      <Card>
        <CardHeader>
          <CardTitle>Book a Taxi</CardTitle>
          <CardDescription>Fill in your details to book a ride with CabsOnline.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="space-y-4">
                <h3 className="font-medium text-lg border-b pb-2">Passenger Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="0412345678" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-lg border-b pb-2">Pickup Location</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="unitNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unit (Opt)</FormLabel>
                        <FormControl>
                          <Input placeholder="12A" {...field} data-testid="input-unit" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="streetNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street No.</FormLabel>
                        <FormControl>
                          <Input placeholder="42" {...field} data-testid="input-street-number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="streetName"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Street Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Wallaby Way" {...field} data-testid="input-street-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pickupSuburb"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pickup Suburb</FormLabel>
                        <FormControl>
                          <Input placeholder="Sydney CBD" {...field} data-testid="input-pickup-suburb" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="destinationSuburb"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destination Suburb</FormLabel>
                        <FormControl>
                          <Input placeholder="Bondi Beach" {...field} data-testid="input-destination-suburb" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-lg border-b pb-2">Schedule</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="pickupDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pickupTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} data-testid="input-time" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" data-testid="button-submit">
                Confirm Booking
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
