# Kundli result calculations

The result is calculated from the selected birth instant and location. The
report uses Swiss Ephemeris, Lahiri sidereal positions, and whole-sign natal
houses. The Kundli results page defaults to Mean Node and the calendar Julian
day of the UTC instant. True Node and the Swiss Ephemeris UT1 correction are
available in Calculation settings. Node and time settings also apply to
transits. A fraction of a second can affect the ascendant in higher divisions.

| Report               | Method                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Birth summary        | The birth instant determines the lunar phase, nakshatra, pada, karana and yoga. The civil weekday changes at midnight and the Vedic weekday changes at sunrise.                                                                                                                                                                                                                             |
| Lagna roles          | Karak lists distinct lords of houses 5, 9 and 1. Marak uses 7 and 2. Badhak uses the lord of house 11 for movable, 9 for fixed and 7 for dual ascendants. Dagdha uses the birth tithi and the selected sign table.                                                                                                                                                                          |
| Grahas and houses    | Dignity prioritizes the natal Moolatrikona arc, exaltation, debilitation and ownership, then fivefold friendship. Temporary friendships come from D1 even when grading another division. The lunar nodes use a neutral natural relationship, the Taurus and Scorpio exaltation axis and aspects to houses 5, 7 and 9. Combustion is independent of dignity and uses a 15° limit for Saturn. |
| Varga charts         | The 16 Shodashavargas and eight additional divisions show the ascendant, nine grahas, Gulika, aspects, sign lords, dignity and 12 houses. D2 uses the solar and lunar Horas. Unequal D30 spans choose the sign and the degree is projected cyclically. D60 starts from the natal sign.                                                                                                      |
| Bhava Chalit         | Equal and Sripati use the ascendant as the first center. Sripati centers trisect the four quadrants using Swiss Ephemeris Porphyry cusps. Adjacent centers determine boundaries. Placidus uses the cusp as the start and assigns the sign of that cusp.                                                                                                                                     |
| Vimshottari and Tara | The report uses the Moon’s elapsed nakshatra fraction and a fixed 365.25-day year. Each subperiod takes its lord’s years divided by 120 of its parent. Intervals include the start and exclude the end. Tara counts inclusively from the Moon’s natal nakshatra in a cycle of nine.                                                                                                         |
| Transits             | Enter local time including seconds in the birth time zone. D1 houses refer to the natal lagna and Moon. D9 and D10 outer-planet houses use their respective transit ascendants. The transit Panchanga shows the civil weekday.                                                                                                                                                              |
| Ashtakavarga         | Eight contributors supply Prastara and Bhinna rows. Sarva sums the seven planetary rows. Trikona precedes Ekadhipatya. The report counts Lagna and the seven grahas for occupation. For a single occupied sign the other sign retains any excess above the occupied score. Pinda uses only the seven grahas for planetary weights.                                                          |
| Strength             | Shadbala includes six strengths and their components. The report also shows Shadvarga and Shodashavarga Vimshopaka, Ishta and Kashta, and Bhava Bala with two occupancy options.                                                                                                                                                                                                            |
| Advanced             | Ten special lagnas, twelve Arudha Padas, three Chara Karaka schemes, Dasha Tara and twelve subsidiary points.                                                                                                                                                                                                                                                                               |

## Downloading a Kundli

Select **Download Kundli JSON** in the report header. The browser creates the
file on your device. It includes the name, birth date, time, coordinates and
time zone, so review it before sharing.

The standard file has seven sections. `birth_details` and `settings` describe
the inputs. `birth_chart` contains D1, all 23 additional divisions, all three
Chalit systems, Ashtakavarga, karakas, dashas and related results. `shadbala`,
`bhava_bala` and `vimshopaka` contain strengths. `current_transits` uses the
date and time shown in **Transits**, or the download instant if that tab has not
been opened. Active Vimshottari periods use the download instant. Outside the
calculated cycle the active periods are null and their subperiod lists are
empty.

Select **Add Yoga, full Dashas and Bala details** to append
`additional_results`. It includes the full three-level timeline, Yoga and Dasha
interpretations, Arudha Padas, detailed positions, transit houses from the Moon,
calculation options and strength components. This option loads static
interpretation files from the site without sending chart inputs.

## Calculation choices

- **Dagdha Rashi** defaults to the sign order observed in public
  [ParasharaGyanJyoti Kundli exports](https://parasharagyanjyoti.com/kundli-ai).
  To reproduce it, select **Open full chart** and **Download Kundli** on the
  [Shukla Saptami](https://parasharagyanjyoti.com/person/2838) and
  [Krishna Saptami](https://parasharagyanjyoti.com/person/3390) examples.
  Compare `birth_chart.panchanga.Tithi` with `birth_chart.dagdha_rashi`. Both
  list Taurus then Scorpio.
  [Trayodashi](https://parasharagyanjyoti.com/person/3406) lists Scorpio, Taurus
  and Leo. The report shows a dash when the export has no assigned signs, as on
  [Purnima](https://parasharagyanjyoti.com/person/353) and
  [Amavasya](https://parasharagyanjyoti.com/person/919).
- **Overview → Calculation settings → Dagdha Rashi method** also offers
  [Tithi Shoonya](https://www.astroved.com/us/specials/tithi-shoonya-dosha).
  This
  [table](https://jyotishkalpadrum.blogspot.com/2020/06/Dagdha-Sign-in-tithi.html)
  gives Cancer and Sagittarius on Saptami. The choice affects only Dagdha Rashi.
- [Tithi boundaries](https://sites.iitgn.ac.in/homi/assets/files/Sriram-%20HoMI%20Teachers%27%20Workshop%20-Feb%2024.pdf#page=35)
  follow lunar elongation. The
  [four fixed karanas](https://namami.gov.in/sites/default/files/Prakshika/Prakashika59%20Siddhanta%20Sundara.pdf#page=120)
  occupy the first and last three half-tithis.
- The
  [additional vargas](https://srath.com/jyoti%E1%B9%A3a/principles-of-divisional-charts/)
  use five equal D5 parts in the order of the D30 sign rulers, odd/even starts
  for D6, modality for D8 and a reverse starting sign for D11. D81 and D150 are
  cyclic, D108 is D12 of D9 and D144 is D12 of D12. The
  [amsha rulers](https://shatabhishaastrology.com/divisional-chart-deities-bphs/)
  use natal divisions. D3, D9 and D45 rotate with the natal sign modality.
  Nature and theme labels are interpretive and vary by lineage.
- The
  [special ascendants](https://learn.raashiphal.com/jaimini-and-special-points/special-lagnas/)
  use elapsed time since the preceding sunrise. Indu counts from the Moon using
  the two ninth lords’ kalas. Sri projects the Moon’s progress through its star
  onto the zodiac starting at the ascendant. The degree-based
  [Varnada convention](https://saptarishisshop.com/a-look-at-the-calculation-of-varnada-lagna-by-abhishekha/)
  combines the longitudes of Lagna and Hora Lagna modulo 360. Pranapada advances
  5° per elapsed minute with the Sun’s modality offset. Karakamsa uses the
  selected Atmakaraka in D9. The seven-role option with Rahu ranks all eight
  candidates and leaves the sixth rank without a role.
- Kalavelas use seven planetary eighths and one unruled eighth. At night the
  first lord is the fifth from the sunrise weekday. The Gulika placement uses
  the beginning of Saturn’s segment. The five solar points do not have separate
  beginning and ending positions.
- Mrityu Bhaga uses
  [sign-specific degree tables](https://www.scribd.com/document/868446388/Jyotisha-Viveka-Chudamani-Vol-2-Rashmika-K-Janardhana-Rao-Z-Library)
  with the
  [Phaladeepika Moon series](https://www.panchanga.lv/?full-site=false&page_id=480).
  This report uses a
  [centered half-degree orb](https://jyotish-blog.blogspot.com/2005/02/mrityu-bhaga.html).
  The marker has no medical or lifespan interpretation.
- The
  [Vimshottari year convention](https://tarashastra.com/learn/birth-nakshatra-vimshottari-dasha),
  [bindu table](https://witchcraftdaily.com/vedic/library/ashtakavarga/index.html)
  and
  [Vimshopaka weights](https://navapanchangam.com/learn/strength/vimsopaka-twenty-point-strength)
  allow comparison across calculators. For Vimshopaka each division contributes
  its weight times the relationship grade divided by 20. Grades in descending
  order are 20, 18, 15, 10, 7 and 5. The displayed strength bands begin at 5, 10
  and 15.

## Strength conventions

The seven grahas from the Sun to Saturn take part. One rupa is 60 virupas. All
totals, ratios and ranks use unrounded numbers. Exact ties share a rank. The
report rounds displayed values to two decimals.

### Shadbala

- **Sthana** adds Uchcha, Saptavargaja, Ojayugma, Kendradi and Drekkana. Uchcha
  is the shortest arc from deepest debilitation in degrees divided by three. The
  [fractional Saptavargaja scale](https://www.dirah.org/shadbala.htm) gives 45
  for the natal Moolatrikona arc, 30 for own sign, then 22.5, 15, 7.5, 3.75 or
  1.875 according to the compound relationship with the sign lord. D1, D2, D3,
  D7, D9, D12 and D30 use the same D1 temporary friendships combined with
  [natural friendships](https://jatakaveda.com/library/teachers/parashara/planets-signs-and-dignities/).
  D1 and D9 parity each contribute 15 for Moon and Venus in even signs or the
  other planets in odd signs. Angular, succedent and cadent houses give 60, 30
  and 15 respectively. The decan order used for the 15-point award is male,
  neutral, female. Vimshopaka is scored separately.
- **Dig** is the shorter arc from the weak direction divided by three. It uses
  the actual Ascendant, Descendant, MC and IC.
- **Kala** uses apparent solar time for Nathonnata and the Sun–Moon arc for
  Paksha. Tribhaga uses thirds of the actual daylight or night interval. Jupiter
  always receives 60. Varsha and Masa use 360-day years and 30-day months with
  714,404,108,572 elapsed days at the start of 1 January 1860. The weekday
  begins at the preceding sunrise. Each of 24 equal horas spans 1/24 of the
  interval between consecutive sunrises. These four lords receive 15, 30, 45 and
  60 respectively. Ayana uses declination projected from tropical longitude and
  true obliquity, with ecliptic latitude omitted. Yuddha transfers the absolute
  difference of the pre-war totals to the planet farther north in ecliptic
  latitude when two planets from Mars through Saturn are less than one degree
  apart. Equal latitudes give no transfer.
- **Cheshta** uses the Sun's Ayana and the Moon's angular distance from the Sun
  divided by three. Each is counted once in its respective field. For the other
  five planets, the implementation uses a Swiss Ephemeris variant of the
  [Cheshta Kendra construction](https://docs.rs/vedaksha-vedic/latest/vedaksha_vedic/shadbala/fn.cheshta_kendra.html).
  For Mercury and Venus, compare heliocentric longitude with the midpoint of
  apparent solar and geocentric planetary longitudes. For Mars, Jupiter and
  Saturn, compare the mean Sun from Earth's orbital elements with the midpoint
  of heliocentric and geocentric planetary longitudes. Midpoints bisect the
  shorter arc. Divide the resulting angular distance by three. This convention
  can differ from tables using mean planetary longitudes.
- **Naisargika** assigns multiples of 60/7 from Saturn through Mars, Mercury,
  Jupiter, Venus, Moon and Sun.
- **Drik** uses the forward arc to the target and
  [degree-based aspects](https://docs.rs/vedaksha-vedic/latest/vedaksha_vedic/drishti/index.html).
  The Jupiter branches starting at 120° and 240° subtract one point per degree.
  Mercury and Jupiter carry full weight and the others one quarter. Benefics add
  and malefics subtract. For Drik and Paksha the waxing Moon is benefic. Mercury
  becomes malefic when sharing a sign with the Sun, Mars, Saturn or waning Moon.

The
[Shadbala requirements in BPHS chapter 27](https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=40)
are 390, 360, 300, 420, 390, 330 and 300 virupas in weekday order from Sunday.
The rank uses total divided by requirement. The
[Ishta and Kashta calculation](https://storage.yandexcloud.net/j108/library/hr6fkynz/Maharishi_Parashara_-_Brihat_Parasara_Hora_Sastra_%28Vol._1%29.pdf#page=289)
uses the arithmetic mean of Uchcha and Cheshta in virupas for Ishta. Kashta is
60 minus Ishta.

### Bhava Bala

The house score combines the lord's Shadbala with directional strength, aspects,
occupants and a time adjustment. House centers start at the ascendant and
advance by 30°. Sagittarius and Capricorn change directional class at 15°. A
matching rising class adds 15. Twilight is defined here as the Sun's center
between 6° below the horizon and sunrise or sunset. The report uses a common
comparison level of 420 virupas for all 12 houses.

The
[five-graha occupancy rule](https://learn.raashiphal.com/strength/bhava-bala/)
adds 60 each for Mercury and Jupiter and deducts 60 each for the Sun, Mars and
Saturn. The default extended option also adds 60 for Venus and uses +60 for the
Moon at least 90° from the Sun or −60 otherwise. This extension is a report
convention. Switching the option recalculates the house totals and ranks while
preserving all planetary scores.

Run `node --test tests/kundli-strength.test.mjs` to exercise these calculations
with local ephemeris files, the J2000 epoch and a planetary conjunction.

## References

- [Swiss Ephemeris programming interface](https://www.astro.com/swisseph/swephprg.htm)
- [Brihat Parashara Hora Shastra, planetary aspects, strengths and Ishta/Kashta, chapters 26–28](https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=38)
- [Shadbala calculation variants and readings of BPHS](https://docs.rs/vedaksha-vedic/latest/vedaksha_vedic/shadbala/index.html)
- [Brihat Parashara Hora Shastra, special lagnas and divisional charts](https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=9)
- [Brihat Parashara Hora Shastra, Vimshopaka weights](https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=11)
- [Brihat Parashara Hora Shastra, combustion thresholds in the translation notes](https://storage.yandexcloud.net/j108/library/hr6fkynz/Maharishi_Parashara_-_Brihat_Parashara_Hora_Sastra_%28Vol._1%29.pdf#page=99)
- [P.V.R. Narasimha Rao, Vedic Astrology, Ashtakavarga reductions](https://storage.yandexcloud.net/j108/library/rptviqw0/P.V.R._Narasimha_Rao_-_Vedic_Astrology_-_An_Integrated_Approach.pdf#page=144)
- [Jatakaveda, Ashtakavarga rules and unreduced totals](https://jatakaveda.com/library/study/ashtakavarga/)
- [Jatakaveda, Parashara and Jaimini calculation conventions](https://jatakaveda.com/library/parashara-jaimini/)
- [Jatakaveda, Shadbala component definitions](https://jatakaveda.com/library/study/shadbala/)
- [Jatakaveda, nakshatra and Tara counting](https://jatakaveda.com/library/study/nakshatras-in-a-chart/)
