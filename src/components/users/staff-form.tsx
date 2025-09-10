
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2 } from "lucide-react";
import type { User } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import { useEffect } from "react";
import { updateUser } from "@/lib/users";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

const staffFormSchema = z.object({
  password: z.string().optional(),
  staffDetails: z.object({
    employeeId: z.string().min(1, "Required"),
    firstName: z.string().min(1, "Required"),
    lastName: z.string().min(1, "Required"),
    emailID: z.string().email(),
    mobileNumber: z.string().min(10, "Must be at least 10 digits"),
    staffGroup: z.string().min(1, "Required"),
    canPostAnnouncements: z.boolean().optional(),
  }),
}).refine(data => {
    // If password exists (meaning it's a new user form), it must be at least 6 characters
    if (data.password !== undefined && data.password !== null && data.password !== '') {
        return data.password.length >= 6;
    }
    return true;
}, {
    message: "Password must be at least 6 characters",
    path: ["password"],
});

type StaffFormData = z.infer<typeof staffFormSchema>;

interface StaffFormProps {
    staff: User | null;
    readOnly?: boolean;
}

const staffGroupOptions = ["Teacher", "Admin Staff", "Indent Admin"];

export function StaffForm({ staff, readOnly = false }: StaffFormProps) {
    const { updateUser: updateAuthUser } = useAuth();
    const isEditing = !!staff;
    const { toast } = useToast();
    const router = useRouter();
    
    const form = useForm<StaffFormData>({
        resolver: zodResolver(staffFormSchema),
        defaultValues: {
            password: '', // Password not shown for edits or readonly
            staffDetails: {
                employeeId: staff?.details?.staffDetails?.employeeId || '',
                firstName: staff?.details?.staffDetails?.firstName || '',
                lastName: staff?.details?.staffDetails?.lastName || '',
                emailID: staff?.email || '',
                mobileNumber: staff?.details?.staffDetails?.mobileNumber || '',
                staffGroup: staff?.details?.staffDetails?.staffGroup || 'Teacher',
                canPostAnnouncements: staff?.canPostAnnouncements || false,
            },
        },
    });
    
    const staffGroup = form.watch('staffDetails.staffGroup');

    useEffect(() => {
        if (staffGroup !== 'Teacher') {
            form.setValue('staffDetails.canPostAnnouncements', false);
        }
    }, [staffGroup, form]);

    useEffect(() => {
        if (staff) {
             form.reset({
                password: '',
                staffDetails: {
                    employeeId: staff.details?.staffDetails?.employeeId || '',
                    firstName: staff.name.split(' ')[0] || '',
                    lastName: staff.name.split(' ').slice(1).join(' ') || '',
                    emailID: staff.email || '',
                    mobileNumber: staff.details?.staffDetails?.mobileNumber || '',
                    staffGroup: staff.details?.staffDetails?.staffGroup || 'Teacher',
                    canPostAnnouncements: staff.canPostAnnouncements || false,
                },
            });
        }
    }, [staff, form])


    const onSubmit = async (data: StaffFormData) => {
        try {
            const userRole = data.staffDetails.staffGroup === 'Indent Admin' ? 'indent-admin' : (data.staffDetails.staffGroup === 'Admin Staff' ? 'admin' : 'staff');

            if (isEditing && staff) {
                const updatedUserData: User = {
                    ...staff,
                    name: `${data.staffDetails.firstName} ${data.staffDetails.lastName}`,
                    email: data.staffDetails.emailID,
                    role: userRole,
                    canPostAnnouncements: data.staffDetails.canPostAnnouncements,
                    details: { ...staff.details, staffDetails: data.staffDetails },
                };
                const updatedUser = await updateUser(updatedUserData);
                
                // if we are updating the currently logged in user, update the auth context
                if (updateAuthUser && updatedUser.id === staff.id) {
                    await updateAuthUser(updatedUser);
                }

                toast({
                    title: "Profile Updated",
                    description: "Your profile information has been successfully updated.",
                });
                router.push('/users');
                router.refresh();

            } else {
                 if (!data.password) {
                    throw new Error("A password must be provided to create a new user.");
                }

                // Create user in Firebase Auth
                const userCredential = await createUserWithEmailAndPassword(auth, data.staffDetails.emailID, data.password);
                const firebaseUser = userCredential.user;

                // Create user in Firestore
                const newUser: Omit<User, 'password'> = {
                    id: firebaseUser.uid,
                    name: `${data.staffDetails.firstName} ${data.staffDetails.lastName}`,
                    email: data.staffDetails.emailID,
                    role: userRole,
                    canPostAnnouncements: data.staffDetails.canPostAnnouncements,
                    details: { staffDetails: data.staffDetails },
                    avatarUrl: '', 
                    lastSeen: new Date(),
                };
                await setDoc(doc(db, 'users', firebaseUser.uid), newUser);

                toast({
                    title: "Staff Created",
                    description: `${newUser.name} has been added to the system.`,
                });
                router.push('/users');
                router.refresh();
            }
        } catch (error: any) {
             let errorMessage = "Could not save the staff member. Please try again.";
            if (error.code === "auth/email-already-in-use") {
                errorMessage = "This email address is already in use by another account.";
            }
            toast({
                variant: "destructive",
                title: "An error occurred",
                description: error?.message || errorMessage,
            });
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                 <Accordion type="multiple" defaultValue={["staff"]} className="w-full">
                    <AccordionItem value="staff">
                        <AccordionTrigger className="text-lg font-semibold">Staff Details</AccordionTrigger>
                        <AccordionContent className="p-4 space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField name="staffDetails.employeeId" control={form.control} render={({field}) => <FormItem><FormLabel>Employee ID</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="staffDetails.firstName" control={form.control} render={({field}) => <FormItem><FormLabel>First Name</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="staffDetails.lastName" control={form.control} render={({field}) => <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="staffDetails.emailID" control={form.control} render={({field}) => <FormItem><FormLabel>Email ID</FormLabel><FormControl><Input {...field} readOnly={readOnly || isEditing} /></FormControl><FormMessage/></FormItem>} />
                                {!isEditing && !readOnly && (
                                     <FormField name="password" control={form.control} render={({field}) => <FormItem><FormLabel>Set Initial Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage/></FormItem>} />
                                )}
                                <FormField name="staffDetails.mobileNumber" control={form.control} render={({field}) => <FormItem><FormLabel>Mobile Number</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                 <FormField name="staffDetails.staffGroup" control={form.control} render={({field}) => <FormItem><FormLabel>Staff Group</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value} disabled={readOnly}><FormControl><SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger></FormControl><SelectContent>{staffGroupOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage/></FormItem>} />
                                 <FormField name="staffDetails.canPostAnnouncements" control={form.control} render={({field}) => <FormItem className="flex items-center gap-2 pt-8"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={readOnly || staffGroup !== 'Teacher'} /></FormControl><FormLabel className="!mt-0">Can Post Announcements</FormLabel></FormItem>} />
                           </div>
                        </AccordionContent>
                    </AccordionItem>
                 </Accordion>
                 {!readOnly && (
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isEditing ? "Update Staff" : "Create Staff"}
                        </Button>
                    </div>
                 )}
            </form>
        </Form>
    )
}
