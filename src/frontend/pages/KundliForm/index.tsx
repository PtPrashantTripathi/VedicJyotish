import ToolPageBanner from "src/frontend/components/ToolPageBanner";
import { useState } from "react";
import { FaCheckCircle, FaMapMarkerAlt, FaMapPin } from "react-icons/fa";
import FormInput from "src/frontend/components/base/FormInput";
import FormSelect from "src/frontend/components/base/FormSelect";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { useLang } from "src/frontend/i18n";
import { formatTimezoneOffset } from "src/frontend/utils/formatters/formatTimezoneOffset";

export default function KundliForm() {
    const session = useSessionContext();
    const { t } = useLang();
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [filteredCities, setFilteredCities] = useState<
        [string, number, number, string][]
    >([]);

    const handleCityChange = (val: string) => {
        session.updateSearchParams({ city: val });
        if (val.trim()) {
            const matches = city_database.filter(([name]) =>
                name.toLowerCase().includes(val.toLowerCase())
            );
            setFilteredCities(matches.slice(0, 10));
        } else {
            setFilteredCities([]);
        }
    };

    return (
        <div style={{ background: "var(--c-bg)" }}>
            {/* Header */}
            <ToolPageBanner title={t("generateKundli")} hindi="जन्म विवरण">
                {t("birthDataSubtitle")}
            </ToolPageBanner>

            <form
                className="mx-auto max-w-3xl space-y-5 rounded-2xl p-4 sm:p-7"
                style={{
                    background: "var(--c-surface)",
                    border: "1px solid var(--c-border)",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                }}
                method="GET"
                action="">
                <input
                    hidden
                    id="page"
                    name="page"
                    value="KundliResult"
                    readOnly
                />
                <input
                    type="hidden"
                    name="tz"
                    value={session.searchParams.tz}
                />
                {!showAdvanced && (
                    <>
                        <input
                            type="hidden"
                            name="tznm"
                            value={session.searchParams.tznm}
                        />
                        <input
                            type="hidden"
                            name="lat"
                            value={session.searchParams.lat}
                        />
                        <input
                            type="hidden"
                            name="lon"
                            value={session.searchParams.lon}
                        />
                    </>
                )}

                <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                    <FormInput
                        type="text"
                        id="user"
                        name="user"
                        placeholder={t("fullName")}
                        label={t("fullName")}
                        value={
                            session.searchParams.user !== "User"
                                ? session.searchParams.user
                                : undefined
                        }
                        onChange={e =>
                            session.updateSearchParams({ user: e.target.value })
                        }
                    />

                    <FormSelect
                        id="gender"
                        name="gender"
                        label={t("gender")}
                        value={session.searchParams.gender}
                        onChange={e =>
                            session.updateSearchParams({
                                gender: e.target.value as "M" | "F",
                            })
                        }>
                        <option value="M">{t("male")}</option>
                        <option value="F">{t("female")}</option>
                    </FormSelect>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormInput
                        label={t("dateOfBirth")}
                        type="date"
                        id="date"
                        name="date"
                        value={session.searchParams.date}
                        onChange={e =>
                            session.updateSearchParams({ date: e.target.value })
                        }
                        required
                    />
                    <FormInput
                        label={t("timeOfBirth")}
                        type="time"
                        step={1}
                        id="time"
                        name="time"
                        value={session.searchParams.time}
                        onChange={e =>
                            session.updateSearchParams({ time: e.target.value })
                        }
                        required
                    />
                </div>

                {/* City Search */}
                <div className="relative">
                    <FormInput
                        id="city"
                        type="search"
                        name="city"
                        label={t("placeOfBirth")}
                        value={session.searchParams.city}
                        onChange={e => handleCityChange(e.target.value)}
                        placeholder="Enter City, State, Country"
                        autoComplete="off"
                        tabIndex={0}
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck="false"
                        role="textbox"
                    />

                    {filteredCities.length > 0 && (
                        <div
                            className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-xl shadow-xl"
                            style={{
                                border: "1px solid var(--c-border-s)",
                                background: "var(--c-surface)",
                            }}>
                            {filteredCities.map(([city, lat, lon, tznm]) => (
                                <button
                                    type="button"
                                    key={`${city}:${lat}:${lon}`}
                                    className="block w-full cursor-pointer border-b border-[var(--c-border)] p-3 text-left text-sm last:border-b-0 hover:bg-[var(--c-warm)] focus-visible:bg-[var(--c-warm)]"
                                    onClick={() => {
                                        session.updateSearchParams({
                                            city,
                                            lat,
                                            lon,
                                            tznm,
                                            tz: timezone_database[tznm],
                                        });
                                        setFilteredCities([]);
                                    }}>
                                    {city}
                                </button>
                            ))}
                        </div>
                    )}

                    <div
                        className="mt-2 space-y-0.5 rounded-xl p-3 text-xs"
                        style={{
                            background: "var(--c-warm)",
                            border: "1px solid var(--c-border)",
                        }}>
                        <p style={{ color: "var(--c-text-2)" }}>
                            <FaMapMarkerAlt className="mr-1 inline-block h-3 w-3 align-middle" />{" "}
                            {t("cityTip")}
                        </p>
                        <p style={{ color: "var(--c-text-m)" }}>
                            <FaMapPin className="mr-1 inline-block h-3 w-3 align-middle" />{" "}
                            {t("cityTip2")}
                        </p>
                        <p style={{ color: "var(--c-text-m)" }}>
                            <FaCheckCircle className="mr-1 inline-block h-3 w-3 align-middle" />{" "}
                            {t("cityTip3")}
                        </p>
                    </div>
                </div>

                {/* Advanced Options */}
                <div
                    style={{ borderTop: "1px solid var(--c-border)" }}
                    className="pt-4">
                    <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                            type="checkbox"
                            checked={showAdvanced}
                            onChange={e => setShowAdvanced(e.target.checked)}
                            className="h-4 w-4 rounded accent-[var(--c-primary)]"
                        />
                        <span
                            className="text-sm font-medium"
                            style={{ color: "var(--c-text-2)" }}>
                            {t("advancedOptions")}
                        </span>
                    </label>

                    {showAdvanced && (
                        <div
                            className="mt-4 space-y-4 rounded-xl p-4"
                            style={{
                                background: "var(--c-warm)",
                                border: "1px solid var(--c-border)",
                            }}>
                            <FormSelect
                                label={t("timezone")}
                                id="tznm"
                                name="tznm"
                                value={session.searchParams.tznm}
                                onChange={e => {
                                    const tznm = e.target.value;
                                    session.updateSearchParams({
                                        tznm,
                                        tz: timezone_database[tznm],
                                    });
                                }}>
                                {Object.entries(timezone_database).map(
                                    ([tznm, tz_offset]) => {
                                        const formatted = formatTimezoneOffset(
                                            tznm,
                                            tz_offset
                                        );
                                        return (
                                            <option key={tznm} value={tznm}>
                                                {formatted}
                                            </option>
                                        );
                                    }
                                )}
                            </FormSelect>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <FormInput
                                    id="lat"
                                    name="lat"
                                    type="number"
                                    label={t("latitude")}
                                    placeholder="22.75"
                                    value={
                                        Number.isFinite(
                                            session.searchParams.lat
                                        )
                                            ? session.searchParams.lat
                                            : ""
                                    }
                                    onChange={e =>
                                        session.updateSearchParams({
                                            lat: parseFloat(e.target.value),
                                        })
                                    }
                                    min="-90"
                                    max="90"
                                    step="0.00000001"
                                />
                                <FormInput
                                    id="lon"
                                    name="lon"
                                    type="number"
                                    label={t("longitude")}
                                    placeholder="77.72"
                                    value={
                                        Number.isFinite(
                                            session.searchParams.lon
                                        )
                                            ? session.searchParams.lon
                                            : ""
                                    }
                                    onChange={e =>
                                        session.updateSearchParams({
                                            lon: parseFloat(e.target.value),
                                        })
                                    }
                                    min="-180"
                                    max="180"
                                    step="0.00000001"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        className="flex-1 rounded-xl py-3 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-[0.98]"
                        style={{
                            background:
                                "linear-gradient(135deg, var(--c-primary) 0%, var(--c-maroon) 100%)",
                            boxShadow: "0 4px 14px rgba(212,163,115,0.35)",
                        }}>
                        {t("generateKundli")} →
                    </button>
                    <button
                        type="reset"
                        className="rounded-xl border px-5 py-3 text-sm font-medium transition-all hover:opacity-80"
                        style={{
                            borderColor: "var(--c-border-s)",
                            color: "var(--c-text-2)",
                            background: "var(--c-surface)",
                        }}>
                        {t("reset")}
                    </button>
                </div>
            </form>
        </div>
    );
}
