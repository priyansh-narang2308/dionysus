import { LogoMark } from "@/components/logo"
import { cn } from "@/lib/utils"

/** Code lines are [indent, width, colour] so each file has its own shape. */
const files = [
    {
        name: "page.tsx", x: 22, y: 62,
        lines: [[0, 52, "#7cc8ff"], [8, 66, "#5b6b95"], [16, 44, "#5b6b95"], [16, 58, "#9d8cff"], [8, 30, "#5b6b95"]],
    },
    {
        name: "auth.ts", x: 150, y: 36,
        lines: [[0, 70, "#5b6b95"], [0, 40, "#9d8cff"], [8, 62, "#7cc8ff"], [8, 48, "#5b6b95"], [0, 18, "#5b6b95"]],
    },
    {
        name: "schema.sql", x: 278, y: 62,
        lines: [[0, 60, "#9d8cff"], [8, 38, "#5b6b95"], [8, 56, "#7cc8ff"], [8, 46, "#5b6b95"], [0, 14, "#5b6b95"]],
    },
] as const

const wires = [
    "M82 164 C82 218 210 196 210 246",
    "M210 138 V246",
    "M338 164 C338 218 210 196 210 246",
    "M210 330 V404",
]

const shorten = (text: string, max = 34) => text.length > max ? `${text.slice(0, max - 1)}…` : text

type Props = {
    /** owner/repo, once the URL is valid */
    repo?: string
    status: string
    busy: boolean
}

/** Files flow into Dionysus and come out as an answer. Names the repository as it is typed. */
export function RepoIllustration({ repo, status, busy }: Props) {
    return (
        <svg viewBox="0 0 420 540" aria-hidden className="h-auto w-full max-w-[440px]">
            <defs>
                <linearGradient id="repo-card" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#17223f" />
                    <stop offset="1" stopColor="#0d152b" />
                </linearGradient>
                <radialGradient id="repo-glow">
                    <stop stopColor="#2f6bff" stopOpacity="0.5" />
                    <stop offset="1" stopColor="#2f6bff" stopOpacity="0" />
                </radialGradient>
            </defs>

            <circle cx="210" cy="288" r="150" fill="url(#repo-glow)" />

            {wires.map((d, i) => (
                <g key={d} fill="none" strokeLinecap="round">
                    <path d={d} stroke="#94aae6" strokeOpacity="0.22" strokeWidth="1.5" />
                    <path
                        d={d}
                        pathLength={100}
                        strokeDasharray="14 86"
                        stroke="#7cc8ff"
                        strokeWidth="2"
                        className="animate-wire motion-reduce:hidden"
                        style={{ animationDuration: busy ? "1s" : "3.2s", animationDelay: `${i * -0.7}s` }}
                    />
                </g>
            ))}

            {files.map((file) => (
                <g key={file.name} transform={`translate(${file.x} ${file.y})`}>
                    <rect width="120" height="102" rx="12" fill="url(#repo-card)" stroke="#94aae6" strokeOpacity="0.24" />
                    <text x="14" y="22" fill="#c6d2f2" fontSize="11" className="font-mono">{file.name}</text>
                    <path d="M0 33H120" stroke="#94aae6" strokeOpacity="0.16" />
                    {file.lines.map(([indent, width, colour], i) => (
                        <rect key={i} x={14 + indent} y={45 + i * 10} width={width} height="4" rx="2" fill={colour} fillOpacity="0.85" />
                    ))}
                </g>
            ))}

            <rect x="168" y="246" width="84" height="84" rx="24" fill="#101a35" stroke="#7cc8ff" strokeOpacity="0.45" />
            <foreignObject x="186" y="264" width="48" height="48">
                <LogoMark className="size-12" />
            </foreignObject>

            {/* Sits over the wire, so it needs its own background */}
            <rect x="70" y="346" width="280" height="44" rx="12" fill="#0b1226" stroke="#94aae6" strokeOpacity="0.2" />
            <text x="210" y="365" textAnchor="middle" fill={repo ? "#f1f5ff" : "#8592b5"} fontSize="12.5" className="font-mono">
                {repo ? shorten(repo) : "owner/repository"}
            </text>
            <text x="210" y="381" textAnchor="middle" fontSize="10.5" fill="#97a3c0" className={cn(busy && "animate-pulse")}>
                {status}
            </text>

            <g transform="translate(50 404)">
                <rect width="320" height="106" rx="16" fill="url(#repo-card)" stroke="#94aae6" strokeOpacity="0.24" />
                <text x="20" y="30" fill="#f1f5ff" fontSize="13" fontWeight="500">Where do we check who is signed in?</text>
                <rect x="20" y="46" width="272" height="5" rx="2.5" fill="#5b6b95" fillOpacity="0.8" />
                <rect x="20" y="58" width="206" height="5" rx="2.5" fill="#5b6b95" fillOpacity="0.8" />
                <rect x="20" y="75" width="62" height="19" rx="6" fill="#2f6bff" fillOpacity="0.22" stroke="#7cc8ff" strokeOpacity="0.35" />
                <text x="51" y="88" textAnchor="middle" fill="#a9dbff" fontSize="10" className="font-mono">auth.ts</text>
            </g>
        </svg>
    )
}
