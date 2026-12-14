import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link } from "react-router-dom";
import { CheckCircle2, Phone } from "lucide-react";
import { trackEvent } from "@/AppRoutes";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const QUOTE_API_URL = (() => {
  const configured = import.meta.env.VITE_QUOTE_API_URL;
  if (configured) return configured;
  const fallback = "https://rydecardetailing.vercel.app/api/quote";
  if (typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.warn(
      "[BookingForm] VITE_QUOTE_API_URL is not set. Falling back to default " +
        fallback +
        ". For production builds, explicitly set VITE_QUOTE_API_URL before `npm run build`."
    );
  }
  return fallback;
})();

const formSchema = z
  .object({
    name: z.string().trim().max(100, "Name cannot exceed 100 characters").optional(),
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (value) => !value || value.length === 0 || value.replace(/\D/g, "").length >= 10,
        "Please enter a valid phone number",
      ),
    email: z
      .string()
      .trim()
      .optional()
      .refine(
        (value) => !value || value.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Please enter a valid email address",
      ),
    vehicleType: z.string().trim().optional(),
    package: z.string().trim().optional(),
    carModel: z.string().trim().max(50, "Car model cannot exceed 50 characters").optional(),
    year: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || /^\d{4}$/.test(value), "Please enter a valid year"),
    message: z
      .string()
      .max(2000, "Message cannot exceed 2000 characters")
      .optional(),
    agreeToTerms: z.boolean().refine((value) => value === true, {
      message: "You must agree to the Terms & Conditions to book.",
    }),
  })
  .superRefine((data, ctx) => {
    const hasPhone = !!data.phone && data.phone.trim().length > 0;
    const hasEmail = !!data.email && data.email.trim().length > 0;

    if (!hasPhone && !hasEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Please provide a phone number or an email address.",
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Please provide a phone number or an email address.",
      });
    }
  });

type BookingFormValues = z.infer<typeof formSchema>;

// Kept in module scope (not component state) so it survives client-side route
// navigation away from and back to the booking page, but is naturally cleared
// on a full page refresh.
let bookingFormDraft: BookingFormValues | null = null;

interface ChecklistItem {
  title: string;
  description: string;
}

interface ContactPhone {
  href: string;
  label: string;
}

interface BookingFormProps {
  defaultPackage?: string;
  onSuccess?: () => void;
  confirmChecklist?: ChecklistItem[];
  contactPhone?: ContactPhone;
  /** Short version for the hero: name, phone, email, service and a message. Same schema, same API. */
  compact?: boolean;
}

const BookingForm = ({ defaultPackage, onSuccess, confirmChecklist, contactPhone, compact }: BookingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const emptyDefaultValues: BookingFormValues = {
    name: "",
    phone: "",
    email: "",
    vehicleType: "",
    package: defaultPackage ?? "",
    carModel: "",
    year: "",
    message: "",
    agreeToTerms: false,
  };

  const defaultValues = bookingFormDraft ?? emptyDefaultValues;

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const agreeToTerms = form.watch("agreeToTerms");

  // Pre-select the package from ?package= (once Book.tsx knows it, after mount) or from the page the form
  // is on (the ceramic page). The page's package wins over one restored from the draft: the draft is shared
  // by every form on the site, so it may hold a package chosen on another page. The customer can still
  // change it afterwards.
  useEffect(() => {
    if (defaultPackage) form.setValue("package", defaultPackage);
  }, [defaultPackage, form]);

  useEffect(() => {
    const subscription = form.watch((values) => {
      bookingFormDraft = values as BookingFormValues;
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsSubmitting(true);

      const { agreeToTerms, ...payload } = values;

      trackEvent("booking_submit", {
        package: values.package || "unspecified",
        vehicle_type: values.vehicleType || "unspecified",
      });

      const response = await fetch(QUOTE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      trackEvent("booking_success", {
        package: values.package || "unspecified",
        vehicle_type: values.vehicleType || "unspecified",
      });

      toast({
        title: "Booking Request Sent!",
        description: "We'll call or email you within 24 hours to confirm your appointment.",
      });
      form.reset(emptyDefaultValues);
      bookingFormDraft = null;
      onSuccess?.();
    } catch (error) {
      console.error("Failed to send booking request to Netlify function", error);
      trackEvent("booking_error", {
        package: values.package || "unspecified",
        error_message: error instanceof Error ? error.message : "unknown",
      });
      toast({
        title: "Something went wrong",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMobileSubmitClick = async () => {
    const isValid = await form.trigger([
      "name",
      "phone",
      "email",
      "vehicleType",
      "package",
      "carModel",
      "year",
      "message",
    ]);
    if (isValid) {
      setShowConfirmDialog(true);
    }
  };

  const handleConfirmAgree = async () => {
    setShowConfirmDialog(false);
    await onSubmit({ ...form.getValues(), agreeToTerms: true });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="booking-form space-y-5">
        {!compact && <p className="booking-group">Your details</p>}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input placeholder="0400 000 000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="your.email@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {!compact && <p className="booking-group">Your vehicle</p>}
        <div className={cn("grid grid-cols-1 gap-4", !compact && "sm:grid-cols-2")}>
          {!compact && (
          <FormField
            control={form.control}
            name="vehicleType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="sedan">Sedan</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                    <SelectItem value="other">UTE</SelectItem>
                    <SelectItem value="truck">Truck</SelectItem>
                    <SelectItem value="van">Van</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          )}
          <FormField
            control={form.control}
            name="package"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Package</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select package" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="basic">Ryde's Exterior Special</SelectItem>
                    <SelectItem value="premium">Full Detail</SelectItem>
                    <SelectItem value="ceramic">Ceramic Coating</SelectItem>
                    <SelectItem value="headlight">Headlight Restoration</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {!compact && (
          <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="carModel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Car Model</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Toyota Camry" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 2020" inputMode="numeric" maxLength={4} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
          </>
        )}
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{compact ? "Car and Details" : "Additional Details"}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={compact ? "Car make and model, suburb, anything we should know" : "Any specific requirements or questions?"}
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {!isMobile && (
          <FormField
            control={form.control}
            name="agreeToTerms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start gap-3 space-y-0 rounded-xl bg-muted/30 p-4">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                </FormControl>
                <div className="space-y-1 leading-snug">
                  <FormLabel className="font-normal leading-snug text-muted-foreground">
                    By submitting this booking, I confirm that the information I have provided is accurate and complete, and that I have read and agree to the{" "}
                    <Link to="/terms" className="font-medium text-primary hover:text-primary/80">
                      Terms &amp; Conditions
                    </Link>
                    .
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />
        )}
        <Button
          type={isMobile ? "button" : "submit"}
          className="h-14 w-full text-base"
          disabled={isSubmitting || (!isMobile && !agreeToTerms)}
          onClick={isMobile ? handleMobileSubmitClick : undefined}
        >
          {isSubmitting ? "Sending..." : compact ? "Get My Quote" : "Submit Booking Request"}
        </Button>
      </form>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="flex max-h-[85vh] flex-col gap-0 p-0">
          <DialogHeader className="shrink-0 p-6 pb-4">
            <DialogTitle>Before Confirming Your Booking</DialogTitle>
            <DialogDescription>Please check the following details:</DialogDescription>
          </DialogHeader>
          <div className="flex-1 space-y-4 overflow-y-auto px-6 pb-6">
            <ul className="space-y-4">
              {confirmChecklist?.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">{item.title}</p>
                    <p className="text-sm text-muted-foreground leading-snug">{item.description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground leading-snug border-t border-border pt-4">
              By submitting this booking, I confirm that the information I have provided is accurate and complete, and that I have read and agree to the{" "}
              <Link to="/terms" className="font-medium text-primary hover:text-primary/80">
                Terms &amp; Conditions
              </Link>
              .
            </p>
            {contactPhone && (
              <a
                href={contactPhone.href}
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0" />
                {contactPhone.label}
              </a>
            )}
          </div>
          <DialogFooter className="shrink-0 flex-row justify-end gap-2 border-t border-border p-6 pt-4 sm:space-x-0">
            <Button type="button" variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleConfirmAgree} disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Agree"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Form>
  );
};

export default BookingForm;
