import type { Confidence } from "../types/study";

interface ConfidenceQuestionProps {
    value: Confidence | null;
    onChange: (value: Confidence) => void;
    disabled?: boolean;
}

const CONFIDENCE_VALUES: Confidence[] = [1, 2, 3, 4, 5];

export default function ConfidenceQuestion({
    value,
    onChange,
    disabled = false,
}: ConfidenceQuestionProps) {

    return (
        <fieldset
            disabled={disabled}
            className={`min-w-0 ${disabled ? "opacity-50" : ""}`}
        >

            <legend className="mb-4 text-base font-semibold">
                2. How confident are you in your answer?
            </legend>

            <div className="grid grid-cols-5 gap-2">

                {CONFIDENCE_VALUES.map(confidence => (

                    <label
                        key={confidence}
                        className={`
                            flex min-h-14 cursor-pointer
                            flex-col items-center justify-center
                            gap-2 border px-2 py-3
                            hover:bg-neutral-100
                            ${value === confidence
                                ? "border-neutral-700 bg-neutral-100"
                                : "border-neutral-300 bg-white"}
                        `}
                    >

                        <span className="text-base font-medium">
                            {confidence}
                        </span>

                        <input
                            type="radio"
                            name="confidence"
                            value={confidence}
                            checked={value === confidence}
                            onChange={() => onChange(confidence)}
                            required
                            className="h-4 w-4 accent-neutral-700"
                        />

                    </label>

                ))}

            </div>

            <div className="
                mt-2 flex justify-between
                gap-3 text-sm text-neutral-600
            ">
                <span>Not confident</span>
                <span>Very confident</span>
            </div>

        </fieldset>
    );
}
