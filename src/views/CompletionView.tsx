import { useState } from "react";
import Button from "../components/Button";


interface CompletionViewProps {
    ratingCount: number;
    onDownload: () => void;
    onRestart: () => void;
}


export default function CompletionView({
    ratingCount,
    onDownload,
    onRestart,
}: CompletionViewProps) {

    const [error, setError] = useState(false);


    function download() {

        try {
            onDownload();
            setError(false);
        }
        catch {
            setError(true);
        }
    }

    return (

        <section className="max-w-3xl">

            <h1 className="text-3xl font-semibold">
                Thank you for your participation.
            </h1>

            <p className="mt-5 text-lg text-neutral-700">
                You rated {ratingCount} robot movements.
                Your answers were successfully submitted
                to the research team.
            </p>

            <section className="
                mt-8 border-t border-neutral-300 pt-6
            ">

                <h2 className="text-xl font-semibold">
                    About this study
                </h2>

                <p className="mt-3 leading-relaxed text-neutral-700">
                    The clips were designed to express different
                    emotions through movement alone.

                    We compare what people perceive with what
                    the movements were designed to express,
                    to learn which movements are understood
                    and which are not.

                    We did not tell you the intended emotions
                    beforehand so that they could not influence
                    your answers.
                </p>

                <p className="mt-3 leading-relaxed text-neutral-700">
                    Please do not share the intended emotions
                    with anyone who might still take part.
                </p>

            </section>

            <div className="mt-8 flex flex-wrap gap-3">

                <Button onClick={download}>
                    Download my answers (JSON)
                </Button>

                <Button
                    variant="secondary"
                    onClick={onRestart}
                >
                    Delete local answers and restart
                </Button>

            </div>

            <p className="mt-3 text-sm text-neutral-600">
                Your responses have been submitted successfully.
                Deleting your local answers does not delete
                the submitted research record.
            </p>

            {error && (
                <p role="alert">
                    Could not download your answers.
                    Please try again.
                </p>
            )}

        </section>

    );
}