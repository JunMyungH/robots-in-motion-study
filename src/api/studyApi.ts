import type { ClipList, Session, StudyStep } from "../types/study";

const STORAGE_KEY = "rim_nextcloud_session_main_v1";
const NEXTCLOUD_CLIP_BASE = "https://tu-clausthal.files.academiccloud.de/public.php/dav/files/fJ74F8WjimAk5tw/clips/";

function nextcloudClipUrl(clipId: string): string {
    if (!/^clip_[0-9a-f]{8}$/.test(clipId)) {
        throw new Error("Invalid clip ID.");
    }
    return new URL(`${clipId}.mp4`, NEXTCLOUD_CLIP_BASE).href;
}

function shuffled<T>(items: T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export async function fetchClips(): Promise<ClipList> {
    const base = import.meta.env.BASE_URL;
    const response = await fetch(`${base}clips.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load clips: ${response.status}`);
    const data: ClipList = await response.json();
    if (!Number.isInteger(data.manifest_version) || !Array.isArray(data.clips)
        || data.clips.length === 0
        || new Set(data.clips.map(c => c.id)).size !== data.clips.length
        || data.clips.some(c => !/^clip_[0-9a-f]{8}$/.test(c.id)
            || c.url !== `clips/${c.id}.mp4`)) {
        throw new Error("Invalid public clip list.");
    }
    return {
        ...data,
        clips: data.clips.map(c => ({ ...c, url: nextcloudClipUrl(c.id) })),
    };
}

export function persistSession(session: Session): Session {
    // Do not advance the UI if storage fails.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
}

export function storedSession(): Session | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session: Session = JSON.parse(raw);
    if (session.schema_version !== 1 || session.consent !== true
        || !Array.isArray(session.clips) || session.clips.length === 0
        || !Array.isArray(session.ratings) || !Array.isArray(session.free_text_clips)
        || session.ratings.length > session.clips.length
        || session.ratings.some((r, i) => r.clip_id !== session.clips[i].id)
        || (session.closing !== null && session.ratings.length !== session.clips.length)
        || (session.completed_at_utc !== null && session.closing === null)) {
        throw new Error("Invalid saved session.");
    }
    // Also migrate previously saved relative/local video URLs without losing answers.
    return {
        ...session,
        clips: session.clips.map(c => ({ ...c, url: nextcloudClipUrl(c.id) })),
    };
}

export function forgetSession(): void {
    localStorage.removeItem(STORAGE_KEY);
}

export async function startSession(): Promise<Session> {
    const data = await fetchClips();
    const clips = shuffled(data.clips);
    const count = Math.min(2 + Math.floor(Math.random() * 2), clips.length);
    const drawn = new Set(shuffled(clips).slice(0, count).map(c => c.id));
    return persistSession({
        schema_version: 1,
        response_id: crypto.randomUUID(),
        manifest_version: data.manifest_version,
        consent: true,
        started_at_utc: new Date().toISOString(),
        clips,
        free_text_clips: clips.filter(c => drawn.has(c.id)).map(c => c.id),
        background: null,
        comprehension_attempts: null,
        ratings: [],
        closing: null,
        completed_at_utc: null,
        submitted_at_utc: null,
    });
}

export function getStep(session: Session | null): StudyStep {
    if (!session) return "landing";
    if (session.completed_at_utc) {
        return session.submitted_at_utc
            ? "completion"
            : "submission";
    }
    if (!session.background) return "background";
    if (session.comprehension_attempts === null) return "instructions";
    if (session.ratings.length < session.clips.length) return "rating";
    return "closing";
}

export function downloadResults(session: Session): void {
    if (!session.completed_at_utc || !session.closing) {
        throw new Error("Study is not complete.");
    }
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rim-${session.response_id}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function uploadResults(session: Session): Promise<void> {
    if (!session.completed_at_utc || !session.closing) {
        throw new Error("Study is not complete.");
    }

    const endpoint = import.meta.env.VITE_RESULTS_API_URL;

    if (!endpoint) {
        throw new Error("Results API is not configured.");
    }

    const payload = {
        schema_version: session.schema_version,
        response_id: session.response_id,
        manifest_version: session.manifest_version,
        consent: session.consent,
        started_at_utc: session.started_at_utc,
        clip_ids: session.clips.map(c => c.id),
        free_text_clips: session.free_text_clips,
        background: session.background,
        comprehension_attempts: session.comprehension_attempts,
        ratings: session.ratings,
        closing: session.closing,
        completed_at_utc: session.completed_at_utc,
    };

    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "omit",
        signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
        throw new Error(`Submission failed: ${response.status}`);
    }

    const result = await response.json();

    if (
        result.saved !== true ||
        result.response_id !== session.response_id
    ) {
        throw new Error("Invalid submission acknowledgement.");
    }
}