const deg_to_rad = Math.PI / 180;
const rad_to_deg = 180 / Math.PI;

function wrapDeg(deg) {
    return ((deg % 360)) % 360;
}

//converting to julian calendar date
function getJulianDate(date) {
    return date.getTime() / 86400000 + 2440587.5;
}

//sidereal time - relative to vern. equinox star grps (not the sun basically)
//sidereal time - degree form (360 degree cap)
function getLocalSiderealTime(date, lonDeg) {
    const jd = getJulianDate(date);
    const days_since_J2000 = jd - 2451545.0;
    const gmst = wrapDeg(280.46061837 + 360.98564736629 * days_since_J2000);
    return wrapDeg(gmst + lonDeg);
}

//converting right ascension and declination into altitude and azimuth(basically the compass direction)
function equatorialToHorizontal(raHours, decDeg, latDeg, lonDeg, date) {
    const lstDeg = getLocalSiderealTime(date, lonDeg);
    const raDeg = raHours * 15;
    const haDeg = wrapDeg(lstDeg - raDeg);

    const ha  = haDeg * deg_to_rad;
    const dec = decDeg * deg_to_rad;
    const lat = latDeg * deg_to_rad;

    const sinAlt =
        Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha); 
    const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

    const cosAlt = Math.cos(altRad);
    let azDeg = 0;

    //double check this part w/ devtools console test thingy
    if (Math.abs(cosAlt) > 1e-6) {
        const cosAz = 
            (Math.sin(dec) - Math.sin(altRad) * Math.sin(lat)) / (cosAlt * Math.cos(lat));
        azDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * rad_to_deg;
        if (Math.sin(ha) > 0) {
            azDeg = 360 - azDeg;
        }
    }

    return {
        alt: altRad * rad_to_deg,
        az: azDeg
    };
}

//Project altitude and azimuth (both in deg) onto a dome thing at (cx,cy)
// Looking up towards the sky- North is top, East is left, South is bottom, West is Right
function projectToDome(altDeg, azDeg, cx, cy, radius) {
    const r = ((90 - altDeg)/90) * radius;
    const azRad = azDeg * deg_to_rad;
    return {
        x: cx - r * Math.sin(azRad),
        y: cy - r * Math.cos(azRad)
    };
}