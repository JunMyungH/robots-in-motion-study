import { useState } from "react";

import Button from "../components/Button";

interface LandingViewProps {
    onProceed: () => void;
    loading: boolean;
    error: string | null;
}

const CONSENT_STATEMENTS = [
    "I confirm that I am 18 years of age or older.",
    "I have read the information above and voluntarily agree to participate in this study.",
    "I voluntarily agree to participate in the study and consent to the processing of my responses as described above.",
];

// US84-R1/R2: information first. Nothing else is requested from the server until all
// three consent boxes are ticked and "Agree and start" is pressed.
export default function LandingView({
    onProceed,
    loading,
    error,
}: LandingViewProps) {

    // None of the boxes is preselected; all must be ticked to continue.
    const [ticked, setTicked] = useState<boolean[]>(
        CONSENT_STATEMENTS.map(() => false)
    );
    const [declined, setDeclined] = useState(false);

    const allTicked = ticked.every(Boolean);

    function toggle(index: number, checked: boolean) {
        setTicked(previous =>
            previous.map((value, i) => (i === index ? checked : value))
        );
    }

    if (declined) {
        return (
            <section className="max-w-3xl">
                <h1 className="text-2xl font-semibold sm:text-3xl">
                    Thank you for your interest.
                </h1>
                <p className="mt-5 text-lg text-neutral-700">
                    You chose not to take part. No data has been collected,
                    and you can close this page.
                </p>
                <div className="mt-8">
                    <Button variant="secondary" onClick={() => setDeclined(false)}>
                        Go back
                    </Button>
                </div>
            </section>
        );
    }

    return (
        <section className="max-w-3xl">

            <p className="
                mb-4 text-sm font-semibold
                uppercase tracking-wider text-accent
            ">
                Robots in Motion
            </p>

            <h1 className="
                text-2xl font-semibold leading-tight
                wrap-break-word
                sm:text-3xl lg:text-4xl
            ">
                How do people perceive emotions
                through robot movement?
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                You will watch short animations of three robot bodies
                (a dog, a fish and a snake) and say which emotion each
                movement seems to express.
            </p>

            <section className="mt-10 border-t border-neutral-300 pt-6">

                <h2 className="text-xl font-semibold">
                    What to expect
                </h2>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-neutral-700">
                    <li>It takes about 10 minutes. You see one clip at a time.</li>
                    <li>After each clip you choose the emotion you perceive and rate your confidence.</li>
                    <li>There are no right or wrong answers. Your first impression is what we want.</li>
                </ul>

            </section>

            <section className="mt-8 border-t border-neutral-300 pt-6">

                <h2 className="text-xl font-semibold">
                    About your participation
                </h2>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-neutral-700">
                    <li>Participation is voluntary and you may stop at any time.</li>
                    <li>
                        We do not ask for your name, email address or any other
                        direct identifier. A few background questions
                        (such as age group and occupation) help us describe who
                        took part. You may choose "Prefer not to answer" for background
                        questions if you do not wish to disclose the information.
                    </li>
                    <li>
                        Your answers are temporarily stored in this browser
                        so that you can resume on the same device.

                        When you finish the study, your responses are
                        sent to the research team's restricted Academic Cloud storage
                        and it would be stored up to 90 days.

                        Please do not include names or other identifying
                        details in your free-text answers.

                        You may stop and delete your local answers
                        before submission. Deleting your local data
                        after submission does not delete the submitted
                        research record.
                    </li>
                </ul>

            </section>

            <fieldset className="mt-10 border-t border-neutral-300 pt-6">

                <legend className="text-xl font-semibold">
                    Consent
                </legend>

                <div className="mt-4 flex flex-col gap-3">
                    {CONSENT_STATEMENTS.map((text, index) => (
                        <label
                            key={text}
                            className="flex cursor-pointer items-start gap-3"
                        >
                            <input
                                type="checkbox"
                                checked={ticked[index]}
                                onChange={event => toggle(index, event.target.checked)}
                                className="mt-1 h-5 w-5 shrink-0"
                            />
                            <span className="text-neutral-800">{text}</span>
                        </label>
                    ))}
                </div>

                <p className="mt-4 text-neutral-700">
                    I understand that there exist some background questions and 
                    that I may discontinue my participation without giving a reason.
                </p>

            </fieldset>

            {error && (
                <p
                    role="alert"
                    className="mt-6 border-l-2 border-neutral-700 pl-4"
                >
                    {error}
                </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <Button
                    onClick={onProceed}
                    disabled={!allTicked || loading}
                    className="w-full sm:w-auto"
                >
                    {loading ? "Starting..." : "Agree and start"}
                    <span aria-hidden="true">→</span>
                </Button>

                <Button
                    variant="secondary"
                    onClick={() => setDeclined(true)}
                    disabled={loading}
                    className="w-full sm:w-auto"
                >
                    Decline and leave
                </Button>

            </div>

        </section>
    );
}
