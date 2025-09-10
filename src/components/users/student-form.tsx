
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import type { User } from "@/types";
import { updateUser } from "@/lib/users";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAuth } from "@/hooks/use-auth";


const studentFormSchema = z.object({
  studentDetails: z.object({
    studentId: z.string().min(1, "Student ID is required"),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    studentEmail: z.string().email("Please enter a valid email"),
  }),
  password: z.string().optional(),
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


type StudentFormData = z.infer<typeof studentFormSchema>;

interface StudentFormProps {
    student: User | null;
    readOnly?: boolean;
}

export function StudentForm({ student, readOnly = false }: StudentFormProps) {
    const isEditing = !!student;
    const { toast } = useToast();
    const router = useRouter();
    const { updateUser: updateAuthUser } = useAuth();
    
    const form = useForm<StudentFormData>({
        resolver: zodResolver(studentFormSchema),
        defaultValues: {
            studentDetails: { 
                studentId: student?.studentId || '',
                firstName: student?.details?.studentDetails?.firstName || student?.name.split(' ')[0] || '',
                lastName: student?.details?.studentDetails?.lastName || student?.name.split(' ').slice(1).join(' ') || '',
                studentEmail: student?.email || '',
            },
            password: '',
        },
    });

    const onSubmit = async (data: StudentFormData) => {
         try {
            if (isEditing && student) {
                const updatedUserData: User = {
                    ...student,
                    name: `${data.studentDetails.firstName} ${data.studentDetails.lastName}`,
                    email: data.studentDetails.studentEmail,
                    studentId: data.studentDetails.studentId,
                    details: { ...student.details, studentDetails: data.studentDetails },
                };
                const updatedUser = await updateUser(updatedUserData);
                // if we are updating the currently logged in user, update the auth context
                if (updateAuthUser && updatedUser.id === student.id) {
                    await updateAuthUser(updatedUser);
                }
                toast({
                    title: "Profile Updated",
                    description: "The student's profile information has been successfully updated.",
                });
                 router.push('/users');
                 router.refresh();
            } else {
                 if (!data.password) {
                    throw new Error("A password must be provided to create a new user.");
                }

                 // Create user in Firebase Auth
                const userCredential = await createUserWithEmailAndPassword(auth, data.studentDetails.studentEmail, data.password);
                const firebaseUser = userCredential.user;

                // Create user in Firestore
                const newUser: Omit<User, 'password'> = {
                    id: firebaseUser.uid,
                    name: `${data.studentDetails.firstName} ${data.studentDetails.lastName}`,
                    email: data.studentDetails.studentEmail,
                    role: 'student',
                    studentId: data.studentDetails.studentId,
                    details: { studentDetails: data.studentDetails },
                    avatarUrl: '',
                    lastSeen: new Date(),
                };
                await setDoc(doc(db, 'users', firebaseUser.uid), newUser);

                toast({
                    title: "Student Created",
                    description: `${newUser.name} has been added to the system.`,
                });
                router.push('/users');
                router.refresh();
            }
        } catch (error: any) {
            let errorMessage = "Could not save the student. Please try again.";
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
                <Accordion type="multiple" defaultValue={["student"]} className="w-full">
                    <AccordionItem value="student">
                        <AccordionTrigger className="text-lg font-semibold">Student Details</AccordionTrigger>
                        <AccordionContent className="p-4 space-y-4">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField name="studentDetails.studentId" control={form.control} render={({field}) => <FormItem><FormLabel>Student ID</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="studentDetails.firstName" control={form.control} render={({field}) => <FormItem><FormLabel>First Name</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="studentDetails.lastName" control={form.control} render={({field}) => <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input {...field} readOnly={readOnly} /></FormControl><FormMessage/></FormItem>} />
                                <FormField name="studentDetails.studentEmail" control={form.control} render={({field}) => <FormItem><FormLabel>Student Email</FormLabel><FormControl><Input {...field} readOnly={readOnly || isEditing} /></FormControl><FormMessage/></FormItem>} />
                                {!isEditing && !readOnly && (
                                   <FormField name="password" control={form.control} render={({field}) => <FormItem><FormLabel>Set Initial Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage/></FormItem>} />
                                )}
                           </div>
                        </AccordionContent>
                    </AccordionItem>
                 </Accordion>
                {!readOnly && (
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isEditing ? "Update Student" : "Create Student"}
                        </Button>
                    </div>
                )}
            </form>
        </Form>
    )
}
