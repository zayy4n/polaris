const deg_to_rad = Math.PI / 180;
const rad_to_deg = 180 / Math.PI;

function wrapDeg(deg) {
    return ((deg % 360) + 360) % 360;
}

//converting to julian calender date 
function getJulianDate(date) {
    return date.getTime() / 86400000
}

//sidereal time - relative to v. equinox star grps (not the sun)
//sidereal time - degree form  (360 degree cap) 
function getLocalSiderealTime(date, lonDeg) {       //longitudinal, might need fix, more specification + localization
    const jd = getJulianDate(date);
    const days_since_J2000 = jd - 2451545.0;
    const gmst = wrapDeg(280.46061837 + 360.98564736629 * days_since_J2000);
    return wrapDeg(gmst + lonDeg);
}       

