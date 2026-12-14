import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import Button from "../components/Button";
import ClipPlayer from "../components/ClipPlayer";
import EmotionQuestion from "../components/EmotionQuestion";
import ConfidenceQuestion from "../components/ConfidenceQuestion";
import PlutchikWheel from "../components/PlutchikWheel";
import FreeTextQuestion from "../components/FreeTextQuestion";

import type {
    Clip,
    Emotion,
    Confidence,
    EmotionAnswer,
    RatingAnswer,
    WheelAnswer,
} from "../types/study";


type Phase = "emotion" | "wheel" | "text";


interface RatingViewProps {
    clip: Clip;
    currentIndex: number;
    totalClips: number;
    askFreeText: boolean;
    onSubmit: (answer: RatingAnswer) => Promise<void>;
}


function secondsSince(start: number): number {

    return Math.round(
        (performance.now() - start) / 100
    ) / 10;
}


export default function RatingView({
    clip,
    currentIndex,
    totalClips,
    askFreeText,
    onSubmit,
}: RatingViewProps) {

    const [phase, setPhase] =
        useState<Phase>("emotion");

    const [emotion, setEmotion] =
        useState<Emotion | null>(null);

    const [confidence, setConfidence] =
        useState<Confidence | null>(null);

    const [alternative, setAlternative] =
        useState("");

    const [freeText, setFreeText] =
        useState("");

    const [watched, setWatched] =
        useState(false);

    const [videoFailed, setVideoFailed] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [saveError, setSaveError] =
        useState(false);


    const endedAt =
        useRef<number | null>(null);

    const answerTime =
        useRef(0);

    const emotionAnswer =
        useRef<EmotionAnswer | null>(null);

    const wheelAnswer =
        useRef<WheelAnswer | null>(null);

    const phaseStart =
        useRef(performance.now());

    const seconds =
        useRef({ one: 0, two: 0 });

    const wheelBlock =
        useRef<HTMLDivElement>(null);

    const saveLock =
        useRef(false);


    useEffect(() => {

        if (phase === "wheel") {

            wheelBlock.current?.scrollIntoView({
                block: "start",
            });
        }

    }, [phase]);


    const canSubmit =
        watched &&
        !saving &&
        emotion !== null &&
        confidence !== null &&
        (
            emotion !== "None of these" ||
            alternative.trim().length > 0
        );


    // US84: Unlock the questions after playback ends.
    function handleEnded() {

        if (endedAt.current === null) {
            endedAt.current = performance.now();
        }

        setWatched(true);
        setVideoFailed(false);
    }


    function startPhase(next: Phase) {

        phaseStart.current = performance.now();

        setPhase(next);
    }


    // Phase 1: Primary Outcome.
    function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (
            phase !== "emotion" ||
            !canSubmit ||
            emotion === null ||
            confidence === null ||
            endedAt.current === null
        ) {
            return;
        }

        // Freeze the primary answer before revealing
        // the Plutchik Wheel.
        emotionAnswer.current = {
            emotion,
            confidence,

            alternative_answer:
                emotion === "None of these"
                    ? alternative.trim()
                    : "",
        };

        answerTime.current = Math.max(
            0,
            Math.round(
                performance.now() - endedAt.current
            )
        );

        seconds.current.one =
            secondsSince(phaseStart.current);

        startPhase("wheel");
    }


    // Save all answers for the current clip.
    async function save(
        wheel: WheelAnswer,
        text: string,
        textSeconds: number
    ) {

        if (!emotionAnswer.current || saveLock.current) {
            return;
        }

        saveLock.current = true;

        setSaving(true);
        setSaveError(false);

        try {

            await onSubmit({

                ...emotionAnswer.current,
                ...wheel,

                watched_fully: true,

                answer_time_ms: answerTime.current,

                free_text_prompted: askFreeText,

                free_text: text,

                seconds_phase1: seconds.current.one,

                seconds_phase2: seconds.current.two,

                seconds_phase3: textSeconds,
            });

        }
        catch {

            setSaveError(true);

        }
        finally {

            saveLock.current = false;

            setSaving(false);
        }
    }


    // Phase 2: Plutchik Wheel.
    function handleWheel(answer: WheelAnswer) {

        if (phase !== "wheel" || saveLock.current) {
            return;
        }

        wheelAnswer.current = answer;

        seconds.current.two =
            secondsSince(phaseStart.current);

        if (askFreeText) {

            startPhase("text");

        }
        else {

            void save(answer, "", 0);
        }
    }


    // Phase 3: Optional Free Text.
    function handleText() {

        if (phase !== "text" || !wheelAnswer.current) {
            return;
        }

        void save(
            wheelAnswer.current,
            freeText.trim(),
            secondsSince(phaseStart.current)
        );
    }


    function handleEmotionChange(value: Emotion) {

        setEmotion(value);

        if (value !== "None of these") {
            setAlternative("");
        }
    }


    return (

        <section>

            <div className="
                mb-5 flex flex-wrap
                items-center justify-between gap-3
            ">

                <h1 className="text-2xl font-semibold">
                    Movement evaluation
                </h1>

                <span className="text-sm text-neutral-600">
                    Clip {currentIndex + 1} of {totalClips}
                </span>

            </div>

            <progress
                value={currentIndex}
                max={totalClips}
                aria-label="Completed clips"
                className="mb-8 h-1 w-full accent-neutral-500"
            />

            <div className="
                grid grid-cols-1 items-start gap-8
                lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]
            ">

                <ClipPlayer
                    clip={clip}
                    watched={watched}
                    onEnded={handleEnded}
                    onError={() => setVideoFailed(true)}
                />

                <div>

                    {phase === "emotion" && (

                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-7"
                        >

                            <EmotionQuestion
                                value={emotion}
                                onChange={handleEmotionChange}
                                alternative={alternative}
                                onAlternativeChange={setAlternative}
                                disabled={!watched}
                            />

                            <div className="border-t border-neutral-200" />

                            <ConfidenceQuestion
                                value={confidence}
                                onChange={setConfidence}
                                disabled={!watched}
                            />

                            <Button
                                type="submit"
                                variant="secondary"
                                disabled={!canSubmit}
                                className="w-full"
                            >
                                Next
                                <span aria-hidden="true">→</span>
                            </Button>

                            {!canSubmit && (

                                <p
                                    className="text-sm text-neutral-500"
                                    aria-live="polite"
                                >
                                    {watched
                                        ? "Please complete both questions to continue."
                                        : "The questions unlock when the clip has ended."}
                                </p>

                            )}

                        </form>

                    )}

                    {phase === "wheel" && (

                        <div ref={wheelBlock}>

                            <p className="text-base font-semibold">
                                Click the one word that best
                                matches what the robot seems to feel.
                            </p>

                            <p className="mb-3 mt-1 text-sm text-neutral-600">
                                Words nearer the centre are stronger.
                                One click answers.
                            </p>

                            <PlutchikWheel
                                onPick={handleWheel}
                                disabled={saving}
                            />

                        </div>

                    )}

                    {phase === "text" && (

                        <FreeTextQuestion

                            question="
                                In your own words: what did the
                                robot seem to be doing or feeling?
                            "

                            value={freeText}
                            onChange={setFreeText}
                            onNext={handleText}

                            buttonLabel={
                                currentIndex === totalClips - 1
                                    ? "Continue"
                                    : "Next clip"
                            }

                            disabled={saving}
                        />

                    )}

                    {videoFailed && (

                        <p
                            role="alert"
                            className="mt-4 text-sm text-red-700"
                        >
                            The video could not be loaded.
                            Reload to retry. Completed clip
                            answers are kept in this browser.
                        </p>

                    )}

                    {saveError && (

                        <p
                            role="alert"
                            className="mt-4 text-sm font-medium text-red-700"
                        >
                            Could not save.{" "}

                            {phase === "wheel"
                                ? "Please click your word again."
                                : "Please press the button again."}
                        </p>

                    )}

                </div>

            </div>

        </section>

    );
}