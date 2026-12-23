// Yulduzlar: [id, nom, RA (soat), og'ish (daraja), yorqinlik]. J2000.
const STARS = [
['sirius','Sirius',6.752,-16.72,-1.46],['arcturus','Arktur',14.261,19.18,-0.05],['vega','Vega',18.616,38.78,0.03],
['capella','Kapella',5.278,46.00,0.08],['rigel','Rigel',5.242,-8.20,0.13],['procyon','Protsion',7.655,5.22,0.34],
['betelgeuse','Betelgeyze',5.919,7.41,0.5],['altair','Altair',19.846,8.87,0.77],['aldebaran','Aldebaran',4.599,16.51,0.85],
['spica','Spika',13.420,-11.16,0.97],['antares','Antares',16.490,-26.43,1.0],['pollux','Polluks',7.755,28.03,1.14],
['fomalhaut','Fomalgaut',22.961,-29.62,1.16],['deneb','Deneb',20.690,45.28,1.25],['regulus','Regul',10.140,11.97,1.35],
['castor','Kastor',7.577,31.89,1.58],['polaris','Qutb yulduzi',2.530,89.26,1.98],
['dubhe','',11.062,61.75,1.79],['merak','',11.031,56.38,2.37],['phecda','',11.897,53.69,2.44],['megrez','',12.257,57.03,3.31],
['alioth','',12.900,55.96,1.77],['mizar','',13.399,54.93,2.27],['alkaid','',13.792,49.31,1.86],
['caph','',0.153,59.15,2.27],['schedar','',0.675,56.54,2.23],['gcas','',0.945,60.72,2.47],['ruchbah','',1.430,60.24,2.68],['segin','',1.907,63.67,3.38],
['bellatrix','',5.419,6.35,1.64],['mintaka','',5.533,-0.30,2.23],['alnilam','',5.604,-1.20,1.70],['alnitak','',5.679,-1.94,1.77],['saiph','',5.796,-9.67,2.09],
['sadr','',20.371,40.26,2.20],['gienah','',20.770,33.97,2.46],['dcyg','',19.750,45.13,2.87],['albireo','',19.512,27.96,3.08],
['denebola','',11.818,14.57,2.14],['algieba','',10.333,19.84,2.08],['zosma','',11.235,20.52,2.56],['chertan','',11.237,15.43,3.34],['adhafera','',10.278,23.42,3.44],
['markab','',23.079,15.21,2.49],['scheat','',23.063,28.08,2.42],['algenib','',0.221,15.18,2.84],['alpheratz','',0.140,29.09,2.06],['mirach','',1.162,35.62,2.05],['almach','',2.065,42.33,2.17],
['elnath','',5.438,28.61,1.65],['menkalinan','',5.992,44.95,1.90],['alcyone','',3.791,24.11,2.87],['alhena','',6.629,16.40,1.93],
['dschubba','',16.006,-22.62,2.32],['graffias','',16.091,-19.81,2.62],['shaula','',17.560,-37.10,1.63],['sargas','',17.622,-43.00,1.87],['larawag','',16.836,-34.29,2.29],
['izar','',14.750,27.07,2.37],['mufrid','',13.911,18.40,2.68],['tarazed','',19.771,10.61,2.72],['alphecca','',15.578,26.71,2.23],
['mirfak','',3.405,49.86,1.79],['algol','',3.136,40.96,2.12],['hamal','',2.120,23.46,2.00],['rasalhague','',17.582,12.56,2.07],['kochab','',14.845,74.16,2.08],
['alphard','',9.460,-8.66,1.98],['diphda','',0.726,-17.99,2.02],['nunki','',18.921,-26.30,2.05],['kaus','',18.403,-34.38,1.85],['adhara','',6.977,-28.97,1.50],['mirzam','',6.378,-17.96,1.98],['wezen','',7.140,-26.39,1.83]
].map(([id,name,ra,dec,mag])=>({id,name,ra,dec,mag}));

const FIGURES = [
['Yetti qaroqchi',['alkaid','mizar','alioth','megrez','dubhe','merak','phecda','megrez']],
['Kassiopeya',['segin','ruchbah','gcas','schedar','caph']],
['Orion',['betelgeuse','bellatrix','mintaka','rigel','saiph','alnitak','betelgeuse'],['mintaka','alnilam','alnitak']],
['Oqqush',['deneb','sadr','albireo'],['dcyg','sadr','gienah']],
['Asad',['regulus','algieba','zosma','denebola','chertan','regulus'],['algieba','adhafera']],
['Pegas',['markab','scheat','alpheratz','algenib','markab'],['alpheratz','mirach','almach']],
['Aqrab',['graffias','dschubba','antares','larawag','sargas','shaula']],
['Javzo',['castor','pollux','alhena']],
['Savr',['elnath','aldebaran','alcyone']],
['Ho‘kizboqar',['mufrid','arcturus','izar']]
].map(([name,...paths])=>({name,paths}));

const PLACE={lat:39.65,lon:66.96}, RAD=Math.PI/180;
const mod=(a,n)=>((a%n)+n)%n;
// Mahalliy yulduz vaqti, daraja
function siderealDeg(date,lon=PLACE.lon){
  const jd=date.getTime()/864e5+2440587.5;
  return mod(280.46061837+360.98564736629*(jd-2451545)+lon,360);
}
function horizontal(star,lst,lat=PLACE.lat){
  const h=(lst-star.ra*15)*RAD,d=star.dec*RAD,p=lat*RAD;
  const alt=Math.asin(Math.sin(d)*Math.sin(p)+Math.cos(d)*Math.cos(p)*Math.cos(h));
  const az=Math.atan2(-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.sin(p)*Math.cos(h));
  return {alt:alt/RAD,az:mod(az/RAD,360)};
}
// Boshni ko'tarib qaragandagi osmon: shimol tepada, sharq chapda
function project({alt,az}){
  const r=(90-alt)/90;
  return {x:-r*Math.sin(az*RAD),y:-r*Math.cos(az*RAD)};
}
// day: 'YYYY-MM-DD', minutes: shu kun yarim tunidan boshlab; Samarqand UTC+5
function momentOf(day,minutes){
  const [y,m,d]=day.split('-').map(Number);
  return new Date(Date.UTC(y,m-1,d,-5,minutes));
}
if(typeof module!=='undefined')module.exports={STARS,FIGURES,siderealDeg,horizontal,project,momentOf};
