"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, ReviewDecisionPanel, type ReviewDecision } from "@/components";
import { ROUTES } from "@/constants";
import { decideReviewAction } from "@/actions/reviews";

/** Envuelve el panel de Melissa y lo conecta con la Server Action. */
export function DecisionForm({ projectId }: { projectId: string }) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const handleDecision = ({ decision, comments }: { decision: ReviewDecision; comments: string }) => {
        setError(null);
        startTransition(async () => {
            const result = await decideReviewAction(projectId, decision, comments);
            if (result.error) {
                setError(result.error);
                return;
            }
            router.push(ROUTES.teacherPanel);
        });
    };

    return (
        <div className="flex flex-col gap-4">
            {error && (
                <Alert tone="error" role="alert" title="No se pudo guardar el dictamen">
                    {error}
                </Alert>
            )}
            <ReviewDecisionPanel onDecision={handleDecision} disabled={isPending} />
        </div>
    );
}