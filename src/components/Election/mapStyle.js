
export const blueStyle = {
  color: '#ffffff',
  weight: 1,
  opacity: 1,
  fillOpacity: 1,
  stroke: true,
  dashArray: null,
  fillColor: '#1a6aff', // Same as color to fill
  fill: true,
  lineCap: 'round',
  lineJoin: 'round',
  strokeColor: '#1a6aff' // White stroke color
};

export const redStyle = {
  color: '#ff4a43',
  weight: 1,
  opacity: 1,
  fillOpacity: 1,
  stroke: true,
  dashArray: null,
  fillColor: '#ff4a43', // Same as color to fill
  fill: true,
  lineCap: 'round',
  lineJoin: 'round',
  strokeColor: '#1a6aff' // White stroke color
};
export const whiteStyle = {
  color: '#ff4a43',
  weight: 1,
  opacity: 1,
  fillOpacity: 1,
  stroke: true,
  dashArray: null,
  fillColor: '#ffffff', // Same as color to fill
  fill: true,
  lineCap: 'round',
  lineJoin: 'round',
  strokeColor: '#1a6aff' // White stroke color
};

export function getStyle(feature) {

  if (feature.properties.section === "2") {

    return {
      ...redStyle,
      fillOpacity: 0.3
    }
  }
  return redStyle;
}

export function getStyleSection(feature, sections) {

  const sectionIndex = sections.findIndex(s=>feature.properties.section.toString() === s.zone_id.toString());

  if(sectionIndex >= 0){

    let fillOpacity = 0;
    const zone = sections[sectionIndex];

    const percent = zone.cnt_base_red/(zone.cnt_pupil/100);

    if(percent < 10) {
      fillOpacity = 0
    } else  if(percent >= 10 && percent < 20) {
      fillOpacity = 0.3
    } else  if(percent >= 20 && percent < 30) {
      fillOpacity = 0.4
    } else  if(percent >= 30 && percent < 40) {
      fillOpacity = 0.6
    } else  if(percent >= 40 && percent < 50) {
      fillOpacity = 0.7
    } else  if(percent >= 50 && percent < 60) {
      fillOpacity = 0.8
    } else  if(percent >= 60) {
      fillOpacity = 1
    }

    return {
      ...redStyle,
      fillOpacity: fillOpacity,

    }
  } else {

    return {
      ...redStyle,
      fillOpacity: 0
    }

  }

}

export function getStyleProvince(feature, rows) {

  const index = rows.findIndex(s=>feature.properties.id.toString() === s.aimag_id.toString());

  if(index >= 0){

    let fillOpacity = 0;
    const row = rows[index];

    const percent = row.cnt_base_red/(row.cnt_pupil/100);

    if(percent < 10) {
      fillOpacity = 0
    } else  if(percent >= 10 && percent < 20) {
      fillOpacity = 0.3
    } else  if(percent >= 20 && percent < 30) {
      fillOpacity = 0.4
    } else  if(percent >= 30 && percent < 40) {
      fillOpacity = 0.6
    } else  if(percent >= 40 && percent < 50) {
      fillOpacity = 0.7
    } else  if(percent >= 50 && percent < 60) {
      fillOpacity = 0.8
    } else  if(percent >= 60) {
      fillOpacity = 1
    }

    return {
      ...redStyle,
      fillOpacity: fillOpacity,

    }
  } else {

    return {
      ...redStyle,
      fillOpacity: 0
    }

  }

}

export function getStyleSoum(feature, rows) {
  const index = rows.findIndex(s=>(feature.properties.id ?? feature.properties.NAME).toString() === s.soum_id.toString());

  if(index >= 0){

    let fillOpacity = 0;
    const row = rows[index];

    const percent = row.cnt_base_red/(row.cnt_pupil/100);

    if(percent < 10) {
      fillOpacity = 0
    } else  if(percent >= 10 && percent < 20) {
      fillOpacity = 0.3
    } else  if(percent >= 20 && percent < 30) {
      fillOpacity = 0.4
    } else  if(percent >= 30 && percent < 40) {
      fillOpacity = 0.6
    } else  if(percent >= 40 && percent < 50) {
      fillOpacity = 0.7
    } else  if(percent >= 50 && percent < 60) {
      fillOpacity = 0.8
    } else  if(percent >= 60) {
      fillOpacity = 1
    }

    return {
      ...redStyle,
      fillOpacity: fillOpacity,

    }
  } else {

    return {
      ...redStyle,
      fillOpacity: 0
    }

  }

}
