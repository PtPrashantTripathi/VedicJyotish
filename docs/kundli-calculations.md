# Kundli result calculations

The result is calculated from the selected birth instant and location. The
report uses Swiss Ephemeris, Lahiri sidereal positions, and whole-sign natal
houses. True Node is the default. The report offers Mean Node as a comparison
setting for Rahu and Ketu, including in transits. Bhava Chalit is shown
separately from natal rashi positions.

| Report               | Method                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Birth summary        | The Sun and Moon's natal longitudes determine tithi, karana, and yoga at birth. The Moon's nakshatra is divided into four equal padas. The Vedic day is counted from local sunrise.                                                                                                                                                                                                                |
| Grahas and houses    | Sign degrees, lords, whole-sign bhavas, and longitudinal speed come from the natal chart. Graha drishti uses the app's seven classical graha aspect rules. Dignity uses classical sign ownership and natural friendships. Combustion uses the shorter solar longitude separation and the direct/retrograde thresholds listed in the Sharma translation notes. Vargottama compares D1 and D9 signs. |
| Varga charts         | The 16 Shodashavarga charts use division-specific sign rules. D2 uses the Sun/Moon Hora, D30 uses unequal spans, and D60 uses the natal-sign starting convention. Displayed degrees are projected within each division.                                                                                                                                                                            |
| Bhava Chalit         | The report can show Placidus or equal houses using their Swiss Ephemeris cusps as boundaries. The Sripati view uses midpoints between adjacent Swiss Ephemeris Sripati house centers as boundaries.                                                                                                                                                                                                |
| Vimshottari and Tara | The dasha period offset uses the Moon's birth nakshatra and the actual birth instant. Active periods use inclusive starts and exclusive ends. Tara uses the inclusive count from the natal Moon's nakshatra, repeating every nine stars. The Dasha Tara table shows that count to the natal nakshatra of each dasha lord.                                                                          |
| Transits             | Positions are recomputed for the chosen instant in the birth time zone. The table counts houses separately from natal Lagna and natal Moon.                                                                                                                                                                                                                                                        |
| Ashtakavarga         | Bhinna tables count contributions from seven classical grahas and the Lagna. Sarva sums the seven planetary rows before reductions. The report includes the Lagna row, Prastara, Trikona and Ekadhipatya reductions, and Rashi, Graha, and Shodhya Pinda. Shodhana occupancy uses the seven classical grahas.                                                                                      |
| Strength             | Shadbala includes six strengths and their component scores. The report also shows Shadvarga Vimshopaka, Ishta and Kashta, and Bhava Bala with two occupancy options.                                                                                                                                                                                                                               |
| Advanced             | Arudha and Upapada use classical sign lords and the tenth-from-result rule for a pada in the same or seventh sign. Chara Karakas rank in-sign degrees using the selected seven- or eight-graha convention. Bhava, Hora and Ghati Lagna advance from the Sun's longitude at the sunrise preceding birth. Upagraha and Kalavela positions come from the natal chart.                                 |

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
  neutral, female. Vimshopaka is an independent six-varga score.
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
