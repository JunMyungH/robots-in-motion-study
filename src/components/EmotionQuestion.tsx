import { EMOTIONS } from "../types/study";
import type { Emotion } from "../types/study";

interface EmotionQuestionProps {
    value: Emotion | null;
    onChange: (emotion: Emotion) => void;

    alternative: string;
    onAlternativeChange: (value: string) => void;

    // locked until the clip has played to the end (US84)
    disabled?: boolean;
}

export default function EmotionQuestion({
    value,
    onChange,
    alternative,
    onAlternativeChange,
    disabled = false,
}: EmotionQuestionProps) {

    return (
        <fieldset
            disabled={disabled}
            className={`min-w-0 ${disabled ? "opacity-50" : ""}`}
        >

            <legend className="mb-4 text-base font-semibold">
                1. Which emotion does the robot appear to express?
            </legend>

            <div className="grid grid-cols-2 gap-3">

                {EMOTIONS.map(emotion => (

                    <label
                        key={emotion}
                        className={`
                            flex min-h-12 cursor-pointer
                            items-center gap-3 border
                            px-4 py-3 text-sm
                            hover:bg-neutral-100
                            ${emotion === "None of these"
                                ? "col-span-2"
                                : ""}
                            ${value === emotion
                                ? "border-neutral-700 bg-neutral-100"
                                : "border-neutral-300 bg-white"}
                        `}
                    >

                        <input
                            type="radio"
                            name="emotion"
                            value={emotion}
                            checked={value === emotion}
                            onChange={() => onChange(emotion)}
                            required
                            className="h-4 w-4 shrink-0 accent-neutral-700"
                        />

                        <span>{emotion}</span>

                    </label>

                ))}

            </div>

            {value === "None of these" && (

                <div className="mt-4">

                    <label
                        htmlFor="alternative-answer"
                        className="block text-sm font-medium"
                    >
                        What emotion would you describe instead?
                    </label>

                    <input
                        id="alternative-answer"
                        type="text"
                        value={alternative}
                        onChange={event =>
                            onAlternativeChange(event.target.value)
                        }
                        maxLength={150}
                        required
                        className="
                            mt-2 w-full border border-neutral-400
                            px-3 py-3 text-base
                        "
                    />

                    <p className="mt-2 text-sm text-neutral-600">
                        Please do not include personal information.
                    </p>

                </div>

            )}

        </fieldset>
    );
}
