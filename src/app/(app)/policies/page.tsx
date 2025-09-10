
import { getPolicies } from "@/lib/policies";
import { PoliciesClient } from "@/components/policies/policies-client";
import type { SchoolPolicy } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { getCurrentUser } from "@/lib/users-server";

export default async function PoliciesPage() {
    const allPolicies = await getPolicies();
    const user = await getCurrentUser();
    const isAdmin = user?.role === 'admin';

    // Filter policies on the server before sending to the client
    const visiblePolicies = isAdmin ? allPolicies : allPolicies.filter(p => p.visible);
    
    // Sort policies by title within their categories
    visiblePolicies.sort((a, b) => a.title.localeCompare(b.title));

    // Group policies by category on the server
    const policiesByCategory = visiblePolicies.reduce((acc, policy) => {
        (acc[policy.category] = acc[policy.category] || []).push(policy);
        return acc;
    }, {} as Record<string, SchoolPolicy[]>);


    return <PoliciesClient initialPoliciesByCategory={policiesByCategory} />;
}
