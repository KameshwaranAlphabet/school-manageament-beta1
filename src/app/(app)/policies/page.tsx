
"use client";

import { getPolicies } from "@/lib/policies";
import { PoliciesClient } from "@/components/policies/policies-client";
import type { SchoolPolicy } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function PoliciesPage() {
    const { user } = useAuth();
    const [policiesByCategory, setPoliciesByCategory] = useState<Record<string, SchoolPolicy[]>>({});
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (user) {
            async function fetchData() {
                const allPolicies = await getPolicies();
                const isAdmin = user?.role === 'admin';

                const visiblePolicies = isAdmin ? allPolicies : allPolicies.filter(p => p.visible);
                visiblePolicies.sort((a, b) => a.title.localeCompare(b.title));

                const groupedPolicies = visiblePolicies.reduce((acc, policy) => {
                    (acc[policy.category] = acc[policy.category] || []).push(policy);
                    return acc;
                }, {} as Record<string, SchoolPolicy[]>);

                setPoliciesByCategory(groupedPolicies);
                setLoading(false);
            }
            fetchData();
        }
    }, [user]);

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return <PoliciesClient initialPoliciesByCategory={policiesByCategory} />;
}
