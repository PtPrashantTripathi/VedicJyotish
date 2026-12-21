/** Schematic Moon at sunrise, with the waxing limb on the right. */
export default function MoonPhase({ angle }: { angle: number }) {
    const x = 11 * Math.cos((angle * Math.PI) / 180);
    const waxing = angle < 180;
    return (
        <svg aria-hidden="true" className="mp-moon" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="11" fill="#393759" />
            <path
                fill="#ffce81"
                d={`M12 1 A11 11 0 0 ${waxing ? 1 : 0} 12 23 A${Math.abs(x)} 11 0 0 ${waxing === x > 0 ? 0 : 1} 12 1`}
            />
            <circle
                cx="12"
                cy="12"
                r="11"
                fill="none"
                stroke="currentColor"
                strokeWidth=".9"
                opacity=".35"
            />
        </svg>
    );
}
