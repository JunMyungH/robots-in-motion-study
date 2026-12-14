import { useRef, useState } from "react";

import FreeTextQuestion from "../components/FreeTextQuestion";

import type { ClosingAnswer } from "../types/study";

// The one closing question after the last clip (story #94).

interface ClosingViewProps {
    // Rejects if the answer could not be saved.
    onSubmit: (answer: ClosingAnswer) => Promise<void>;
}

export default function ClosingView({
    onSubmit,
}: ClosingViewProps) {

    const [text, setText] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState(false);

    const start = useRef(performance.now());


    async function finish() {

        setSaving(true);
        setSaveError(false);

        try {

            await onSubmit({
                closing_text: text.trim(),
                seconds_closing:
                    Math.round(
                        (performance.now() - start.current) / 100
                    ) / 10,
            });

        }
        catch {

            setSaveError(true);

        }
        finally {

            setSaving(false);

        }
    }


    return (
        <section className="max-w-3xl">

            <h1 className="mb-6 text-2xl font-semibold">
                One last question
            </h1>

            <FreeTextQuestion
                question={
                    "What in the movements helped you decide, " +
                    "or made it hard?"
                }
                value={text}
                onChange={setText}
                onNext={finish}
                buttonLabel="Finish"
                disabled={saving}
            />

            {saveError && (
                <p
                    role="alert"
                    className="mt-4 text-sm font-medium text-red-700"
                >
                    Could not save. Please press Finish again.
                </p>
            )}

        </section>
    );
}
