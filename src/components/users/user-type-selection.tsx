
"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

interface UserTypeSelectionProps {
    selectedRole: 'student' | 'staff';
    onRoleChange: (role: 'student' | 'staff') => void;
}

export const UserTypeSelection = ({ selectedRole, onRoleChange }: UserTypeSelectionProps) => (
    <RadioGroup
        defaultValue={selectedRole}
        onValueChange={(value) => onRoleChange(value as 'student' | 'staff')}
        className="grid grid-cols-2 gap-4"
    >
        <div>
            <RadioGroupItem value="student" id="student" className="peer sr-only" />
            <label
                htmlFor="student"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
            >
                Create Student
            </label>
        </div>
        <div>
            <RadioGroupItem value="staff" id="staff" className="peer sr-only" />
            <label
                htmlFor="staff"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
            >
                Create Staff
            </label>
        </div>
    </RadioGroup>
);
