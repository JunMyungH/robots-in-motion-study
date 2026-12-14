import { useRef, useState } from "react";

import StudyLayout from "./components/StudyLayout";
import Button from "./components/Button";

import LandingView from "./views/LandingView";
import BackgroundView from "./views/BackgroundView";
import InstructionsView from "./views/InstructionsView";
import RatingView from "./views/RatingView";
import ClosingView from "./views/ClosingView";
import CompletionView from "./views/CompletionView";

import {
    downloadResults,
    forgetSession,
    getStep,
    persistSession,
    startSession,
    storedSession,
    uploadResults
} from "./api/studyApi";

import type {
    BackgroundAnswers,
    ClosingAnswer,
    RatingAnswer,
    Session,
} from "./types/study";


const SAVE_ERROR =
    "Your answers could not be saved in this browser. Please try again.";


function App() {

    const [initial] = useState(() => {

        try {
            return {
                session: storedSession(),
                failed: false,
            };
        }
        catch {
            return {
                session: null,
                failed: true,
            };
        }
    });

    const [session, setSession] = useState<Session | null>(initial.session);

    const [restoreFailed, setRestoreFailed] = useState(initial.failed);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const starting = useRef(false);
    const submitting = useRef(false);

    const step = getStep(session);

    const currentIndex = session?.ratings.length ?? 0;

    const clip = session?.clips[currentIndex];

    function update(next: Session) {

        setSession(persistSession(next));

        setError(null);

        window.scrollTo(0, 0);
    }


    async function start() {

        if (starting.current) return;

        starting.current = true;

        setBusy(true);
        setError(null);

        try {

            setSession(await startSession());

            window.scrollTo(0, 0);

        }
        catch {

            setError(
                "The study could not be started. " +
                "Check your connection and browser storage."
            );

        }
        finally {

            starting.current = false;

            setBusy(false);
        }
    }


    function submitBackground(background: BackgroundAnswers) {

        if (!session || step !== "background") return;

        try {
            update({...session, background});
        }
        catch {
            setError(SAVE_ERROR);
        }
    }


    function finishInstructions(attempts: number) {

        if (!session || step !== "instructions") return;

        try {
            update({...session, comprehension_attempts: attempts});
        }
        catch {
            setError(SAVE_ERROR);
        }
    }

    async function submitRating(answer: RatingAnswer) {

        if (
            !session ||
            step !== "rating" ||
            !clip ||
            !answer.watched_fully
        ) {
            throw new Error("Invalid rating state.");
        }

        update({
            ...session,
            ratings: [
                ...session.ratings,
                {
                    ...answer,
                    response_id: session.response_id,
                    manifest_version: session.manifest_version,
                    clip_id: clip.id,
                    presentation_order: currentIndex + 1,
                },
            ]
        });
    }

    async function sendResults(completed: Session) {

        if (
            submitting.current ||
            completed.submitted_at_utc
        ) {
            return;
        }

        submitting.current = true;

        setBusy(true);
        setError(null);

        try {

            await uploadResults(completed);

            const acknowledged: Session = {
                ...completed,
                submitted_at_utc: new Date().toISOString(),
            };

            setSession(acknowledged);

            try {
                persistSession(acknowledged);
            }
            catch {
                // The remote submission succeeded.
                // If local storage fails, the same payload
                // can safely be retried after a reload.
                console.warn(
                    "Submission succeeded, but local state could not be updated."
                );
            }

            window.scrollTo(0, 0);

        }
        catch (error) {

            console.error("Result submission failed:", error);

            setError(
                "Submission could not be confirmed. " +
                "Your answers are kept in this browser. " +
                "Please retry."
            );

        }
        finally {

            submitting.current = false;

            setBusy(false);
        }
    }

    async function submitClosing(answer: ClosingAnswer) {

        if (
            !session ||
            step !== "closing" ||
            submitting.current
        ) {
            throw new Error("Invalid closing state.");
        }

        const completed: Session = {
            ...session,

            closing: {
                ...answer,
                response_id: session.response_id,
                free_text_clips: session.free_text_clips,
            },

            completed_at_utc: new Date().toISOString(),
            submitted_at_utc: null,
        };

        // Save locally before attempting remote submission.
        update(completed);

        // Submit to Cloudflare and Nextcloud.
        await sendResults(completed);
    }

    function reset() {

        if (submitting.current) {
            return;
        }

        if (!window.confirm("Delete the saved study data from this browser?")) {
            return;
        }

        try {

            forgetSession();
            setSession(null);
            setRestoreFailed(false);
            setError(null);

            window.scrollTo(0, 0);

        }
        catch {
            setError("Could not remove the saved data.");
        }
    }


    return (

        <StudyLayout>

            {restoreFailed ? (

                <section className="max-w-3xl">

                    <p role="alert">
                        The saved study could not be restored.
                    </p>

                    <Button onClick={reset}>
                        Discard saved data and restart
                    </Button>

                    {error && (
                        <p role="alert">{error}</p>
                    )}

                </section>

            ) : <>

                {step === "landing" && (

                    <LandingView
                        onProceed={start}
                        loading={busy}
                        error={error}
                    />

                )}

                {step === "background" && (

                    <BackgroundView
                        onSubmit={submitBackground}
                        saving={false}
                        error={error}
                    />

                )}

                {step === "instructions" && (

                    <>
                        <InstructionsView
                            onContinue={finishInstructions}
                        />

                        {error && (
                            <p role="alert">{error}</p>
                        )}
                    </>

                )}

                {step === "rating" && session && clip && (

                    <RatingView
                        key={clip.id}
                        clip={clip}
                        currentIndex={currentIndex}
                        totalClips={session.clips.length}

                        askFreeText={
                            session.free_text_clips
                                .includes(clip.id)
                        }

                        onSubmit={submitRating}
                    />

                )}

                {step === "closing" && (

                    <ClosingView
                        onSubmit={submitClosing}
                    />

                )}
                {step === "submission" && session && (

                    <section className="max-w-3xl">

                        <h1 className="text-3xl font-semibold">
                            Submitting your answers
                        </h1>

                        <p
                            className="mt-5 text-lg text-neutral-700"
                            aria-live="polite"
                        >
                            {busy
                                ? "Sending your answers. Please keep this page open."
                                : "Submission has not yet been confirmed. Your answers are saved locally."
                            }
                        </p>

                        {error && (
                            <p
                                className="mt-4 text-red-700"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                        <Button
                            className="mt-6"
                            disabled={busy}
                            onClick={() => void sendResults(session)}
                        >
                            {busy
                                ? "Submitting..."
                                : "Retry submission"
                            }
                        </Button>

                        {!busy && (

                            <div className="mt-4">

                                <Button
                                    variant="secondary"
                                    onClick={reset}
                                >
                                    Delete local copy
                                </Button>

                                <p className="mt-2 text-sm text-neutral-600">
                                    If an earlier submission succeeded,
                                    deleting the local copy will not remove it.
                                </p>

                            </div>

                        )}

                    </section>

                )}

                {step === "completion" && session && (

                    <CompletionView
                        ratingCount={session.ratings.length}

                        onDownload={
                            () => downloadResults(session)
                        }

                        onRestart={reset}
                    />

                )}

                {session &&
                    step !== "completion" &&
                    step !== "submission" && (

                    <div className="
                        mt-8 border-t
                        border-neutral-200 pt-4
                    ">

                        <Button
                            variant="secondary"
                            onClick={reset}
                        >
                            Withdraw and delete local answers
                        </Button>

                        {error &&
                            step !== "background" &&
                            step !== "instructions" && (

                            <p role="alert">{error}</p>

                        )}

                    </div>

                )}

            </>}

        </StudyLayout>

    );
}

export default App;