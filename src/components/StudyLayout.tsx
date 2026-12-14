import type { ReactNode } from "react";
import universityLogo from "../assets/tu-clausthal-logo.gif";

interface StudyLayoutProps {
    children: ReactNode;
}

export default function StudyLayout({
    children,
}: StudyLayoutProps) {

    return (
        <div className="flex min-h-screen flex-col">

            <header className="border-t-4 border-t-tuc-green
                    border-b border-b-tuc-gray-light">

                <div className="
                    mx-auto flex max-w-6xl
                    flex-wrap items-center justify-between
                    gap-4 px-6 py-5
                ">

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <a
                            href="https://www.tu-clausthal.de/en/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Visit TU Clausthal website (opens in a new tab)"
                            className="block min-w-0 max-w-full transition-opacity hover:opacity-80"
                        >
                            <img src={universityLogo} 
                                alt="Clausthal University of Technology" 
                                className="h-auto w-48 max-w-full object-contain sm:w-64" />
                        </a>

                        <div className="border-neutral-300 sm:border-l sm:pl-6">
                            <p className="text-base font-semibold">
                                Human-Centered Information Systems
                            </p>
                            <p className="mt-1 text-sm text-neutral-600">
                                HCIS Research Group
                            </p>
                        </div>
                    </div>

                    <div className="text-sm text-neutral-600">
                        Robots in Motion
                    </div>

                </div>

            </header>

            <main className="mx-auto w-full min-w-0 max-w-6xl
                flex-1 px-4 py-6
                sm:px-6 sm:py-10">
                {children}
            </main>

            <footer className="border-t border-tuc-gray-light">

                <div className="
                    mx-auto flex max-w-6xl
                    flex-col gap-3 px-6 py-6
                    text-sm text-neutral-600
                    sm:flex-row sm:justify-between
                ">

                    <div>
                        <p className="font-medium text-neutral-800">
                            Technische Universität Clausthal
                        </p>

                        <p>HCIS Research Group</p>

                        <p>38678 Clausthal-Zellerfeld, Germany</p>

                        <a href="https://www.ifi-hcis.tu-clausthal.de/ueber-uns/kontakt"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Study contact (opens in a new tab)"
                        >
                            Study contact
                        </a>
                    </div>

                    <nav
                        aria-label="University information"
                        className="flex flex-col gap-2"
                    >
                        <a href="https://www.tu-clausthal.de/en/data-privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="University privacy information (opens in a new tab)"
                        >
                            University privacy information
                        </a>

                        <a href="https://www.tu-clausthal.de/impressum"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="University imprint (opens in a new tab)"
                        >
                            University imprint
                        </a>
                    </nav>

                </div>

            </footer>

        </div>
    );
}