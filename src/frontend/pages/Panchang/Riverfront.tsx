/** The daily and monthly views share the same riverfront at dawn and at night. */
export default function Riverfront({ night = false }: { night?: boolean }) {
    return (
        <svg
            className="pan-sky"
            viewBox="0 0 820 240"
            preserveAspectRatio="xMaxYMax slice"
            aria-hidden="true"
            focusable="false">
            <defs>
                <radialGradient
                    id="pan-dawn"
                    cx="58%"
                    cy="77%"
                    r="58%"
                    gradientTransform="translate(0 -1.08) scale(1 2.4)">
                    <stop stopColor={night ? "#ffbf91" : "#ffdc8c"} />
                    <stop
                        offset=".23"
                        stopColor={night ? "#b38096" : "#fb9966"}
                    />
                    <stop
                        offset=".54"
                        stopColor={night ? "#605686" : "#ac586b"}
                    />
                    <stop
                        offset=".81"
                        stopColor={night ? "#333662" : "#503657"}
                    />
                    <stop offset="1" stopColor="#242344" />
                </radialGradient>
                <linearGradient id="pan-water" x2="0" y2="1">
                    <stop stopColor={night ? "#ab91a9" : "#fcb47a"} />
                    <stop
                        offset="1"
                        stopColor={night ? "#393c6b" : "#81506a"}
                    />
                </linearGradient>
                <g id="pan-shrine">
                    <path d="M-23 0v-29h-3v-5h4v-5h3q2-20 14-40h10q12 20 14 40h3v5h4v5h-3V0Z" />
                    <path d="M-7-78h14v-4H4l-4-9-4 9h-3Z" />
                    <path
                        stroke="currentColor"
                        strokeWidth="1.6"
                        d="M0-88v-20"
                    />
                    <path
                        fill="#ff9c50"
                        d="M1-107q9-6 19 0l-8 2 5 4q-8-2-16 1Z"
                    />
                    <path
                        stroke="#f9a061"
                        strokeWidth="1.4"
                        opacity=".6"
                        fill="none"
                        d="M-22-29h44m-42-6h38m-34-5h30m-14-36v34m-6-29-6 28m16-27 6 27m-28 16v23m34-23v23"
                    />
                    <path fill="#f8ad68" d="M-5 0v-15q0-5 5-7 5 2 5 7V0Z" />
                </g>
                <g id="pan-dome">
                    <path d="M-21 0v-22h-3v-4h5q1-10 9-14l8-6 2-10 2 10 8 6q8 4 9 14h5v4h-3V0Z" />
                    <path
                        stroke="#fbb775"
                        opacity=".63"
                        d="M-22-24h44m-35 4V0M13-20V0"
                    />
                    <path fill="#ffb971" d="M-7 0v-10q0-6 7-9 7 3 7 9V0Z" />
                </g>
                <path
                    id="pan-bird"
                    d="M-9-3q6 0 9 4 2-5 9-6"
                    stroke="#492b47"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    fill="none"
                />
            </defs>
            <path fill="url(#pan-dawn)" d="M0 0h820v240H0z" />
            {night ? (
                <g fill="#ffedca">
                    {Array.from({ length: 92 }, (_, i) => (
                        <circle
                            key={i}
                            cx={165 + ((i * 137) % 650)}
                            cy={5 + ((i * i * 13 + i * 37) % 128)}
                            r={i % 6 === 0 ? 1.45 : 0.85}
                            opacity={0.4 + (i % 4) * 0.16}
                        />
                    ))}
                    <g transform="translate(475 87)">
                        <g stroke="#ffedca" fill="none" opacity=".6">
                            <circle r="57" strokeWidth=".6" />
                            <circle
                                r="64"
                                strokeDasharray="1 5"
                                strokeWidth="1.8"
                            />
                        </g>
                        <circle r="49" opacity=".14" />
                        <circle r="43" />
                        <path
                            fill="#eac597"
                            opacity=".45"
                            d="M-35-12q7-21 22-20l7 8 13-3 9 10-14 9-6-5-15 10-9-8ZM5 22l9-7 8 5 9-1-9 10-13 4Z"
                        />
                        <circle cx="-14" cy="14" r="7" fill="#f8dbb2" />
                        <circle cx="24" cy="3" r="5" fill="#f8dbb2" />
                        {[-1, 1].map(side => (
                            <g
                                key={side}
                                transform={`translate(0 -26) scale(${side} 1)`}>
                                <path
                                    d="M74-2Q174 2 265-47"
                                    stroke="#ffedca"
                                    strokeDasharray="1 5"
                                    opacity=".75"
                                    fill="none"
                                />
                                <path d="M97-16a15 15 0 1 1 0 30q-18-15 0-30M144-24a13 13 0 0 1 0 26ZM190-34a11 11 0 0 1 0 22q12-11 0-22" />
                                <path d="m78-38 2 6 5 2-5 2-2 6-2-6-5-2 5-2zm56 55 1 5 4 1-4 1-1 5-1-5-4-1 4-1z" />
                            </g>
                        ))}
                    </g>
                </g>
            ) : (
                <>
                    <g transform="translate(475 115)">
                        <g
                            fill="none"
                            stroke="#ffe2a5"
                            strokeWidth=".7"
                            opacity=".52">
                            <circle r="65" />
                            <circle r="84" />
                            <circle r="106" strokeDasharray="1 5" />
                            {Array.from({ length: 60 }, (_, i) => (
                                <path
                                    key={i}
                                    transform={`rotate(${i * 6})`}
                                    d={i % 5 === 0 ? "M0-59V-100" : "M0-68V-79"}
                                />
                            ))}
                        </g>
                        <circle r="52" fill="#fff1b6" />
                    </g>
                    <g fill="#ffcb88" opacity=".45">
                        <path d="M288 89q42-1 76-6l99 6zm151 45 106-6 64 6zm85-79 85-6 88 6zm-143 99 77-5 89 5z" />
                        <circle cx="288" cy="38" r="1.7" />
                        <circle cx="624" cy="29" r="2" />
                        <circle cx="412" cy="22" r="1.2" />
                    </g>
                    <use href="#pan-bird" transform="translate(368 59)" />
                    <use
                        href="#pan-bird"
                        transform="translate(344 45) scale(.65)"
                    />
                    <use
                        href="#pan-bird"
                        transform="translate(387 40) scale(.55)"
                    />
                    <use
                        href="#pan-bird"
                        transform="translate(552 88) scale(.7)"
                    />
                </>
            )}
            <path
                fill={night ? "#65557f" : "#ad5d68"}
                d="M140 145q105-39 181-21t146 41q85-9 140-49t213 2v79H140Z"
            />
            <path
                fill={night ? "#403b66" : "#69405b"}
                d="M0 139 85 116q81-40 169 3t133 38 96 19q68-34 113-20t224-32v86H0Z"
            />
            <path fill="url(#pan-water)" d="M160 184h660v56H160z" />
            <path
                stroke="#ffe4a0"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                d="M441 188h74m-62 4h43m-73 5h68m9 0h12m-68 7h74m-57 5h23m-92 8h28m20 0h48m6 0h34m-87 8h75m-108 8h75"
                opacity=".85"
            />
            <g
                fill={night ? "#302c56" : "#56324d"}
                color={night ? "#302c56" : "#56324d"}>
                <use
                    href="#pan-shrine"
                    transform="translate(594 182) scale(.52)"
                />
                <use
                    href="#pan-shrine"
                    transform="translate(640 167) scale(.85)"
                />
                <use
                    href="#pan-shrine"
                    transform="translate(769 145) scale(1.13)"
                />
                <use
                    href="#pan-dome"
                    transform="translate(365 181) scale(.66)"
                />
                <path d="M330 173h58v8h37v5H219v-39h111ZM543 184v-7h67v-19h103v-19h107v45z" />
            </g>
            <g
                fill={night ? "#1b1c3d" : "#30233f"}
                color={night ? "#1b1c3d" : "#30233f"}>
                <use
                    href="#pan-shrine"
                    transform="translate(701 152) scale(1.26)"
                />
                <use href="#pan-dome" transform="translate(652 171)" />
                <use
                    href="#pan-dome"
                    transform="translate(749 165) scale(1.15)"
                />
                <use
                    href="#pan-dome"
                    transform="translate(808 134) scale(1.22)"
                />
                <use
                    href="#pan-shrine"
                    transform="translate(311 175) scale(.87)"
                />
                <path d="M518 189v-4h41v-5h64v-12h46v-18h65v12h39v-32h47v110H609v-6h-22v-6h-22v-5h76v-6h-21v-6h-20v-6h-21v-6h-23v-5h-20v-5ZM0 144h287v24h48v20h31v7h-85v7h-81v7h33v6h22v7h27v6h37v7h19v5H0z" />
                <path
                    fill="none"
                    stroke="#e08d65"
                    opacity=".62"
                    strokeWidth="1.5"
                    d="M558 186h115m-90 6h141m-125 6h51m-26 6h109m-81 6h121m-87-50h37m-41 9h45m-10 8h83m-227 52h98m-74 6h139"
                />
                {Array.from({ length: 9 }, (_, i) => (
                    <path
                        key={i}
                        transform={`translate(${680 + i * 16} 191)`}
                        d="M0 0v-5q3-7 6 0v5Z"
                        fill="#f4a164"
                    />
                ))}
                <path d="M365 208q28 6 56-1l-8 8h-40zm19 1 5-8h2l3 8z" />
                <path
                    d="m399 202-14 19"
                    stroke="currentColor"
                    strokeWidth="1.4"
                />
            </g>
        </svg>
    );
}
