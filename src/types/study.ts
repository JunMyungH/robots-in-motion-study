export interface Clip {
    id: string;
    url: string;
}

export interface ClipList {
    manifest_version: number;
    clips: Clip[];
}

export const EMOTIONS = [
    "Happy",
    "Afraid",
    "Sad",
    "Curious",
    "Angry",
    "Surprised",
    "None of these",
] as const;

export type Emotion = typeof EMOTIONS[number];

export type Confidence = 1 | 2 | 3 | 4 | 5;

// Plutchik's wheel
export type WheelPetal =
    | "joy"
    | "trust"
    | "fear"
    | "surprise"
    | "sadness"
    | "disgust"
    | "anger"
    | "anticipation"
    | "none";

export type WheelRing = "mild" | "basic" | "intense";
export interface WheelAnswer {
    wheel_petal: WheelPetal;
    // null when the centre ("none fits") was clicked.
    wheel_ring: WheelRing | null;
}

export interface EmotionAnswer {
    emotion: Emotion;
    alternative_answer: string;
    confidence: Confidence;
}

// All three phases of one clip.
export interface RatingAnswer extends EmotionAnswer, WheelAnswer {
    watched_fully: boolean;
    answer_time_ms: number;
    free_text_prompted: boolean;
    free_text: string;
    seconds_phase1: number;
    seconds_phase2: number;
    seconds_phase3: number;
}

export interface Rating extends RatingAnswer {
    response_id: string;
    manifest_version: number;
    clip_id: string;
    presentation_order: number;
}

// The question after the last clip.
export interface ClosingAnswer {
    closing_text: string;
    seconds_closing: number;
}

export interface Closing extends ClosingAnswer {
    response_id: string;
    free_text_clips: string[];
}

export type SeenBefore = "yes" | "no" | "not_sure";

export type AnimalName = "dog" | "fish" | "snake";

export interface AnimalAnswer {
    ever: string | null;
    duration: string | null;
    current: string | null;
}

export interface BackgroundAnswers {
    seen_before: SeenBefore;
    age_group: string | null;
    gender: string | null;
    occupation: string | null;
    study_field: string | null;
    robot_experience: string | null;
    animals: Partial<Record<AnimalName, AnimalAnswer>>;
}

// Returned by POST /api/sessions and /api/resume. Only ids and urls: the intended
// emotion and robot body never leave the server.
export interface Session {
    schema_version: 1;
    response_id: string;
    manifest_version: number;
    consent: true;
    started_at_utc: string;

    clips: Clip[];
    free_text_clips: string[];

    background: BackgroundAnswers | null;
    comprehension_attempts: number | null;

    ratings: Rating[];
    closing: Closing | null;

    completed_at_utc: string | null;
    submitted_at_utc: string | null;
}

// information + consent -> background -> instructions -> clips -> debrief
export type StudyStep =
    | "landing"
    | "background"
    | "instructions"
    | "rating"
    | "closing"
    | "submission"
    | "completion";
