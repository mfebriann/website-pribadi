import { z } from "zod";

export const projectTypes = ["Website / web app", "Mobile app", "Fullstack development", "Technical consultation", "Other"] as const;
export const budgets = ["Let’s discuss", "Under $500", "$500–$2,000", "$2,000–$5,000", "$5,000+"] as const;
export const timelines = ["Flexible", "ASAP", "1–3 months", "3+ months"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Use 120 characters or fewer."),
  email: z.string().trim().max(254, "Use 254 characters or fewer.").pipe(z.email("Enter a valid email address.")),
  projectType: z.enum(projectTypes, { error: "Choose a project type." }),
  budget: z.union([z.enum(budgets), z.literal("")], { error: "Choose a budget from the list." }).optional(),
  timeline: z.enum(timelines, { error: "Choose a timeline." }),
  description: z.string().trim().min(1, "Describe your project.").max(3000, "Use 3,000 characters or fewer."),
  companyWebsite: z.string().max(200).optional(),
});

export type Inquiry = z.infer<typeof contactSchema>;
export type FieldErrors = Partial<Record<keyof Inquiry, string[]>>;
export const contactMessages = {
  unavailable: "The inquiry form is currently unavailable. You can reach me on LinkedIn.",
  invalid: "Check the highlighted fields and try again.",
  limited: "Too many inquiries in a short time. Please try again in a few minutes.",
  pending: "Sending your inquiry…",
  success: "Thanks for reaching out. Your inquiry has been sent.",
  error: "Your inquiry could not be sent. Please try again.",
};
