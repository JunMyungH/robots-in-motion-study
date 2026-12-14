import { useEffect, useState } from "react";

import type { WheelAnswer, WheelPetal, WheelRing } from "../types/study";

// Phase 2 of the rating (story #94): Plutchik's wheel, answered with one click.
// Eight petals, three rings.  The strongest words are in the middle, the
// weakest outside.  Words and order: docs/plutchik_mapping.md.

interface Petal {
    petal: Exclude<WheelPetal, "none">;
    hue: number;
    // [mild, basic, intense]
    words: [string, string, string];
}

// Clockwise from the top.  Opposite petals are four places apart.
const PETALS: Petal[] = [
    { petal: "joy", hue: 48, words: ["serenity", "joy", "ecstasy"] },
    { petal: "trust", hue: 90, words: ["acceptance", "trust", "admiration"] },
    { petal: "fear", hue: 145, words: ["apprehension", "fear", "terror"] },
    { petal: "surprise", hue: 192, words: ["distraction", "surprise", "amazement"] },
    { petal: "sadness", hue: 220, words: ["pensiveness", "sadness", "grief"] },
    { petal: "disgust", hue: 270, words: ["boredom", "disgust", "loathing"] },
    { petal: "anger", hue: 0, words: ["annoyance", "anger", "rage"] },
    { petal: "anticipation", hue: 28, words: ["interest", "anticipation", "vigilance"] },
];

interface Ring {
    ring: WheelRing;
    word: 0 | 1 | 2;
    inner: number;
    outer: number;
    // Pale colour: the stronger the ring, the darker.
    lightness: number;
}

const RINGS: Ring[] = [
    { ring: "mild", word: 0, inner: 168, outer: 246, lightness: 93 },
    { ring: "basic", word: 1, inner: 110, outer: 168, lightness: 87 },
    { ring: "intense", word: 2, inner: 52, outer: 110, lightness: 80 },
];

const HUB_RADIUS = 52;
const PICKED_FILL = "var(--color-accent)";


// Point at a clockwise angle (degrees, 0 = top).
function point(radius: number, angle: number): [number, number] {
    const rad = angle * Math.PI / 180;
    return [radius * Math.sin(rad), -radius * Math.cos(rad)];
}


function sectorPath(
    inner: number,
    outer: number,
    from: number,
    to: number
): string {
    const [x1, y1] = point(outer, from);
    const [x2, y2] = point(outer, to);
    const [x3, y3] = point(inner, to);
    const [x4, y4] = point(inner, from);

    return `M ${x1} ${y1} A ${outer} ${outer} 0 0 1 ${x2} ${y2} ` +
        `L ${x3} ${y3} A ${inner} ${inner} 0 0 0 ${x4} ${y4} Z`;
}


interface Part {
    key: string;
    label: string;
    answer: WheelAnswer;
    fill: string;
    shape: "sector" | "hub";
    path: string;
    lines: { text: string; x: number; y: number }[];
}


function buildParts(): Part[] {
    const parts: Part[] = [];

    PETALS.forEach(({ petal, hue, words }, index) => {
        const centre = index * 45;

        for (const { ring, word, inner, outer, lightness } of RINGS) {
            const [x, y] = point((inner + outer) / 2, centre);

            parts.push({
                key: `${petal}-${ring}`,
                label: words[word],
                answer: { wheel_petal: petal, wheel_ring: ring },
                fill: `hsl(${hue} 55% ${lightness}%)`,
                shape: "sector",
                path: sectorPath(inner, outer, centre - 22.5, centre + 22.5),
                lines: [{ text: words[word], x, y }],
            });
        }
    });

    parts.push({
        key: "none",
        label: "none fits",
        answer: { wheel_petal: "none", wheel_ring: null },
        fill: "#ffffff",
        shape: "hub",
        path: "",
        lines: [
            { text: "none", x: 0, y: -8 },
            { text: "fits", x: 0, y: 8 },
        ],
    });

    return parts;
}

const PARTS = buildParts();


interface PlutchikWheelProps {
    // Called once per click.
    onPick: (answer: WheelAnswer) => void;
    disabled?: boolean;
}

export default function PlutchikWheel({
    onPick,
    disabled = false,
}: PlutchikWheelProps) {

    const [picked, setPicked] = useState<string | null>(null);
    const [hovered, setHovered] = useState<string | null>(null);
    const [focused, setFocused] = useState<string | null>(null);

    // Hover only counts after the mouse has moved: otherwise the word under
    // the resting pointer looks pre-selected when the wheel appears.
    const [moved, setMoved] = useState(false);

    function pick(part: Part, detail: number) {
        // The second click of a double-click on "Next" is not an answer.
        if (disabled || picked !== null || detail > 1) {
            return;
        }

        setPicked(part.key);
        onPick(part.answer);
    }

    // A failed save enables the wheel again.
    useEffect(() => {
        if (!disabled) {
            setPicked(null);
        }
    }, [disabled]);

    return (
        <div>

            <svg
                viewBox="-248 -248 496 496"
                role="group"
                aria-label="Wheel of feelings"
                onPointerMove={() => setMoved(true)}
                className="mx-auto block select-none"
                style={{
                    width: "min(100%, calc(100vh - 230px), 520px)",
                    minWidth: "min(100%, 300px)",
                }}
            >

                {PARTS.map(part => {

                    const active =
                        part.key === picked ||
                        part.key === focused ||
                        (moved && part.key === hovered);

                    return (
                        <g
                            key={part.key}
                            role="button"
                            tabIndex={0}
                            aria-label={part.label}
                            className="cursor-pointer outline-none"
                            onClick={event => pick(part, event.detail)}
                            onKeyDown={event => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    pick(part, 1);
                                }
                            }}
                            onMouseEnter={() => setHovered(part.key)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setFocused(part.key)}
                            onBlur={() => setFocused(null)}
                        >

                            {part.shape === "sector" ? (
                                <path
                                    d={part.path}
                                    fill={active ? PICKED_FILL : part.fill}
                                    stroke="#ffffff"
                                    strokeWidth={2.5}
                                />
                            ) : (
                                <circle
                                    r={HUB_RADIUS}
                                    fill={active ? PICKED_FILL : part.fill}
                                    stroke="#d4d4d4"
                                    strokeWidth={2.5}
                                />
                            )}

                            {part.lines.map(line => (
                                <text
                                    key={line.text}
                                    x={line.x}
                                    y={line.y}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    fontSize={12}
                                    fontWeight={600}
                                    fill={active ? "#ffffff" : "#1d1d24"}
                                    pointerEvents="none"
                                >
                                    {line.text}
                                </text>
                            ))}

                        </g>
                    );
                })}

            </svg>

        </div>
    );
}
