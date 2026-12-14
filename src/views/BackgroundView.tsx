import { useState } from "react";
import type { FormEvent } from "react";

import Button from "../components/Button";

import type {
    AnimalAnswer,
    AnimalName,
    BackgroundAnswers,
    SeenBefore,
} from "../types/study";

type Option = [value: string, label: string];

const AGE_GROUPS: Option[] = [
    ["18_24", "18–24"], ["25_34", "25–34"], ["35_44", "35–44"],
    ["45_54", "45–54"], ["55_64", "55–64"], ["65_plus", "65 or older"],
    ["prefer_not", "Prefer not to answer"],
];

const GENDERS: Option[] = [
    ["male", "Male"], ["female", "Female"], ["other", "Other"],
    ["prefer_not", "Prefer not to answer"],
];

const OCCUPATIONS: Option[] = [
    ["student", "Student"], ["employed", "Employed"],
    ["self_employed", "Self-employed"], ["not_working", "Not currently working"],
    ["retired", "Retired"], ["other", "Other"],
    ["prefer_not", "Prefer not to answer"],
];

const ROBOT_EXPERIENCE: Option[] = [
    ["none", "None: I have never used or worked with robots"],
    ["seen_or_used", "I have seen or used robots (for example a robot vacuum or a toy robot)"],
    ["use_regularly", "I use robots regularly"],
    ["work_with", "I study, build or work with robots"],
    ["prefer_not", "Prefer not to answer"],
];

const YES_NO: Option[] = [
    ["yes", "Yes"], ["no", "No"], ["prefer_not", "Prefer not to answer"],
];

const DURATIONS: Option[] = [
    ["under_1", "Less than 1 year"], ["1_to_3", "1 to less than 3 years"],
    ["3_to_5", "3 to less than 5 years"], ["5_plus", "5 years or more"],
    ["prefer_not", "Prefer not to answer"],
];

const SEEN_OPTIONS: [SeenBefore, string][] = [
    ["no", "No"], ["yes", "Yes"], ["not_sure", "Not sure"],
];

const ANIMALS: AnimalName[] = ["dog", "fish", "snake"];

const EMPTY_ANIMAL: AnimalAnswer = { ever: null, duration: null, current: null };


interface SelectFieldProps {
    id: string;
    label: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
}

function SelectField({ id, label, options, value, onChange }: SelectFieldProps) {
    return (
        <div className="mt-5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={event => onChange(event.target.value)}
                required
                className="mt-2 min-h-11 w-full border border-neutral-400 bg-white px-3 py-2 text-base"
            >
                <option value="">Choose…</option>
                {options.map(([optionValue, text]) => (
                    <option key={optionValue} value={optionValue}>{text}</option>
                ))}
            </select>
        </div>
    );
}


interface BackgroundViewProps {
    onSubmit: (answers: BackgroundAnswers) => void;
    saving: boolean;
    error: string | null;
}

// US84-R4: prior exposure (required, used to exclude people who have seen the robots)
// and the optional background questions: age, gender, profession, animals.
export default function BackgroundView({
    onSubmit,
    saving,
    error,
}: BackgroundViewProps) {

    const [seenBefore, setSeenBefore] = useState<SeenBefore | null>(null);
    const [ageGroup, setAgeGroup] = useState("");
    const [gender, setGender] = useState("");
    const [occupation, setOccupation] = useState("");
    const [studyField, setStudyField] = useState("");
    const [experience, setExperience] = useState("");
    const [animals, setAnimals] = useState<Record<AnimalName, AnimalAnswer>>({
        dog: EMPTY_ANIMAL, fish: EMPTY_ANIMAL, snake: EMPTY_ANIMAL,
    });

    const isStudent = occupation === "student";
    const animalsAnswered = ANIMALS.every(name => {
        const animal = animals[name];

        if (!animal.ever) {
            return false;
        }

        if (animal.ever === "yes") {
            return Boolean(animal.duration && animal.current);
        }

        return true;
    });

    const canContinue =
        seenBefore !== null &&
        ageGroup !== "" &&
        gender !== "" &&
        occupation !== "" &&
        experience !== "" &&
        animalsAnswered &&
        !saving;

    function setAnimal(name: AnimalName, change: Partial<AnimalAnswer>) {
        setAnimals(previous => {
            const next = { ...previous[name], ...change };
            if (next.ever !== "yes") {
                next.duration = null;
                next.current = null;
            }
            return { ...previous, [name]: next };
        });
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (!canContinue || seenBefore === null) {
            return;
        }

        const answered: BackgroundAnswers["animals"] = {};

        for (const name of ANIMALS) {
            if (animals[name].ever) {
                answered[name] = animals[name];
            }
        }

        onSubmit({
            seen_before: seenBefore,
            age_group: ageGroup || null,
            gender: gender || null,
            occupation: occupation || null,
            study_field: isStudent ? studyField.trim() || null : null,
            robot_experience: experience || null,
            animals: answered,
        });
    }

    return (
        <section className="max-w-3xl">

            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-accent">
                Before we begin
            </p>

            <h1 className="text-2xl font-semibold sm:text-3xl">
                A few questions about you
            </h1>

            <form onSubmit={handleSubmit} className="mt-8">

                <fieldset>
                    <legend className="mb-4 text-base font-semibold">
                        Have you seen any of these robots (a robot dog, fish
                        or snake like the ones you are about to watch) before?
                    </legend>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {SEEN_OPTIONS.map(([value, text]) => (
                            <label
                                key={value}
                                className={`
                                    flex min-h-12 cursor-pointer items-center gap-3
                                    border px-4 py-3 text-sm hover:bg-neutral-100
                                    ${seenBefore === value
                                        ? "border-neutral-700 bg-neutral-100"
                                        : "border-neutral-300 bg-white"}
                                `}
                            >
                                <input
                                    type="radio"
                                    name="seen_before"
                                    value={value}
                                    checked={seenBefore === value}
                                    onChange={() => setSeenBefore(value)}
                                    required
                                    className="h-4 w-4 shrink-0"
                                />
                                <span>{text}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <h2 className="mt-10 border-t border-neutral-300 pt-6 text-xl font-semibold">
                    About you 
                </h2>

                <SelectField id="age_group" label="Age group"
                    options={AGE_GROUPS} value={ageGroup} onChange={setAgeGroup} />

                <SelectField id="gender" label="Gender"
                    options={GENDERS} value={gender} onChange={setGender} />

                <SelectField id="occupation" label="Occupational status"
                    options={OCCUPATIONS} value={occupation}
                    onChange={value => {
                        setOccupation(value);
                        if (value !== "student") setStudyField("");
                    }} />

                {isStudent && (
                    <div className="mt-5">
                        <label htmlFor="study_field" className="block text-sm font-medium">
                            What do you study? (Optional)
                        </label>
                        <input
                            id="study_field"
                            type="text"
                            maxLength={100}
                            value={studyField}
                            onChange={event => setStudyField(event.target.value)}
                            placeholder="For example: computer science, nursing, biology"
                            className="mt-2 min-h-11 w-full border border-neutral-400 px-3 py-2 text-base"
                        />
                    </div>
                )}

                <SelectField id="robot_experience" label="Previous experience with robots"
                    options={ROBOT_EXPERIENCE} value={experience} onChange={setExperience} />

                <h2 className="mt-10 border-t border-neutral-300 pt-6 text-xl font-semibold">
                    Animals 
                </h2>

                {ANIMALS.map(name => (
                    <div key={name} className="mt-2">

                        <SelectField
                            id={`${name}_ever`}
                            label={`Have you ever owned a ${name}?`}
                            options={YES_NO}
                            value={animals[name].ever ?? ""}
                            onChange={value => setAnimal(name, { ever: value || null })}
                        />

                        {animals[name].ever === "yes" && (
                            <div className="ml-4 border-l border-neutral-300 pl-4">
                                <SelectField
                                    id={`${name}_duration`}
                                    label={`For how long have you owned a ${name} in total?`}
                                    options={DURATIONS}
                                    value={animals[name].duration ?? ""}
                                    onChange={value => setAnimal(name, { duration: value || null })}
                                />
                                <SelectField
                                    id={`${name}_current`}
                                    label={`Do you currently own a ${name}?`}
                                    options={YES_NO}
                                    value={animals[name].current ?? ""}
                                    onChange={value => setAnimal(name, { current: value || null })}
                                />
                            </div>
                        )}

                    </div>
                ))}

                {error && (
                    <p role="alert" className="mt-6 border-l-2 border-neutral-700 pl-4">
                        {error}
                    </p>
                )}

                <div className="mt-8">
                    <Button
                        type="submit"
                        disabled={!canContinue}
                        className="w-full sm:w-auto"
                    >
                        {saving ? "Saving..." : "Continue"}
                        <span aria-hidden="true">→</span>
                    </Button>

                    {!canContinue && !saving && (
                        <p
                            className="mt-3 text-sm text-neutral-500"
                            aria-live="polite"
                        >
                            Please answer all required questions to continue.
                            You may select "Prefer not to answer" where available.
                        </p>
                    )}
                </div>

            </form>

        </section>
    );
}
