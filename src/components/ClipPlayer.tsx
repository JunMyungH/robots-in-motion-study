import type { Clip } from "../types/study";

interface ClipPlayerProps {
    clip: Clip;
    watched: boolean;
    onEnded: () => void;
    onError: () => void;
}

export default function ClipPlayer({
    clip,
    watched,
    onEnded,
    onError,
}: ClipPlayerProps) {

    return (
        <section>

            <div className="overflow-hidden bg-neutral-900">

                {/* muted + playsInline: allowed to autoplay and stays inline on iOS */}
                <video
                    key={clip.id}
                    src={clip.url}
                    className="block aspect-video w-full object-contain"
                    autoPlay
                    controls
                    muted
                    playsInline
                    preload="auto"
                    onEnded={onEnded}
                    onError={onError}
                    aria-label="Robot movement video"
                />

            </div>

            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                {watched
                    ? "Now answer the questions. You may replay the clip first."
                    : "Watch the clip to the end to unlock the questions. You may replay it afterwards."}
            </p>

        </section>
    );
}
