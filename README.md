# polaris
> a precise overhead star compass built in vanilla html, css and javascript!

> shoutout to my precalc teacher for helping me wrap my head around the math!! (legend)

## features
-- Controls ("lat", "lon", "hours"): lets you test any spot on the planet of earth (mars and moon coming soon) and drag the time slider to watch the position of stars as the earth rotates

-- Accurate brightness scale (but relative): lower or negative numbers are brighter compared to higher numbers. based on apparent magnitude, which in simple terms is a reverse logarithmic brightness scale.

-- Help box: a quick overview of polaris and what you're seeing!

## to be added
-- a larger directory of stars (and other celestial objects?) which scrapes from NASA databases.

-- options to toggle what stars would actually be visible from your location in real life, based on the bortle scale.

## notes
-- automatic coordinate grabber for adjusting to the user's latitude and longitude wasn't added for the sake of privacy! 
-- the keyword "J2000" can be seen many times across the repo. it refers to the standard baseline value (position and time!) which is used by astrophysicists for measuring positions uniformly (based on earth's rotation)

## Math & Reference Links
- Sidereal time & J2000 formulas: [USNO- Computing Approximate Sidereal Time](https://aa.usno.navy.mil/faq/GAST) and [USNO - Sidereal Time](https://aa.usno.navy.mil/data/siderealtime)
- Julian date & time reference: [ESA navipedia - Time references](https://gssc.esa.int/navipedia/index.php/Time_References)