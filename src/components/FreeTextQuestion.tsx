import type { ReactNode } from "react";

import Button from "./Button";

// A free-text question with one button.  Used for phase 3 (after the wheel,
// on 2-3 random clips) and for the closing question (story #94).

interface FreeTextQuestionProps {
    question: ReactNode;
    value: string;
    onChange: (value: string) => void;
    onNext: () => void;
    buttonLabel: string;
    disabled?: boolean;
}

export default function FreeTextQuestion({
    question,
    value,
    onChange,
    onNext,
    buttonLabel,
    disabled = false,
}: FreeTextQuestionProps) {

    return (
        <div className="flex flex-col gap-3">

            <label
                htmlFor="free-text"
                className="text-base font-semibold"
            >
                {question}
            </label>

            <p className="text-sm text-neutral-600">
                Optional. Please do not write names
                or other personal details.
            </p>

            <textarea
                id="free-text"
                value={value}
                onChange={event => onChange(event.target.value)}
                maxLength={500}
                rows={5}
                autoFocus
                className="
                    w-full resize-y border border-neutral-400
                    px-3 py-3 text-base
                "
            />

            <Button
                variant="secondary"
                disabled={disabled}
                onClick={event => {
                    // The second click of a double-click is not an answer.
                    if (event.detail <= 1) {
                        onNext();
                    }
                }}
                className="w-full"
            >
                {buttonLabel}
                <span aria-hidden="true">→</span>
            </Button>

        </div>
    );
}
