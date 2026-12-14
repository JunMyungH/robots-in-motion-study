import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../components/Button";

interface InstructionsViewProps {
    // attempts = how many tries the comprehension question needed
    onContinue: (attempts: number) => void;
}

const CHOICES: [value: string, label: string][] = [
    ["a", "Which emotion the robot seems to express, and how confident I am"],
    ["b", "What the robot is called"],
    ["c", "To describe the movement in a few sentences"],
];

export default function InstructionsView({ onContinue }: InstructionsViewProps) {

    const [choice, setChoice] = useState<string | null>(null);
    const [attempts, setAttempts] = useState(0);
    const [wrong, setWrong] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (choice === null) {
            return;
        }

        const tries = attempts + 1;
        setAttempts(tries);

        if (choice !== "a") {
            setWrong(true);
            return;
        }

        setWrong(false);
        onContinue(tries);
    }

    return (
        <section className="max-w-3xl">

            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-accent">
                How it works
            </p>

            <h1 className="text-2xl font-semibold sm:text-3xl">
                Watch, then answer
            </h1>

            <ul className="mt-6 list-disc space-y-2 pl-5 text-neutral-700">
                <li>Watch each clip until it ends. You can replay it before you answer.</li>
                <li>Choose the emotion the movement seems to express, or "None of these" if none fits.</li>
                <li>Rate how confident you are, from 1 (not confident) to 5 (very confident).</li>
                <li>Additional questions follow. Some ask for optional free-text answers.</li>
            </ul>

            <form onSubmit={handleSubmit} className="mt-8 border-t border-neutral-300 pt-6">

                <fieldset>
                    <legend className="mb-4 text-base font-semibold">
                        Quick check: what will you be asked after each clip?
                    </legend>

                    <div className="flex flex-col gap-3">
                        {CHOICES.map(([value, text]) => (
                            <label
                                key={value}
                                className={`
                                    flex min-h-12 cursor-pointer items-center gap-3
                                    border px-4 py-3 text-sm hover:bg-neutral-100
                                    ${choice === value
                                        ? "border-neutral-700 bg-neutral-100"
                                        : "border-neutral-300 bg-white"}
                                `}
                            >
                                <input
                                    type="radio"
                                    name="comprehension"
                                    value={value}
                                    checked={choice === value}
                                    onChange={() => setChoice(value)}
                                    required
                                    className="h-4 w-4 shrink-0"
                                />
                                <span>{text}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                {wrong && (
                    <p role="alert" className="mt-6 border-l-2 border-neutral-700 pl-4">
                        Not quite. After each clip you choose the emotion the robot
                        seems to express and rate your confidence.
                    </p>
                )}

                <div className="mt-8">
                    <Button type="submit" disabled={choice === null} className="w-full sm:w-auto">
                        Begin
                        <span aria-hidden="true">→</span>
                    </Button>
                </div>

            </form>

        </section>
    );
}
