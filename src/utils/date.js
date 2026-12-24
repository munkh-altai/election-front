import Moment from 'moment'

export function getDate(date) {

  if (typeof date === 'string' || date instanceof String) {
    return  Moment(date).format('YYYY-MM-DD');
  } else {
    if ((new Date(date)).toString() !== "Invalid Date") {
      return Moment(date).format("YYYY-MM-DD");
    } else {
      return Moment(date * 1).format("YYYY-MM-DD");
    }
  }
}
export function today(){
  return Moment().format('YYYY-MM-DD');
}
export function afterMonth(){
  return Moment().add(1, 'months').format('YYYY-MM-DD');
}
export function afterYear(){
  return Moment().add(1, 'years').format('YYYY-MM-DD');
}
export function toMoment(date) {
  return Moment(date)
}

export function toTime(time) {

  return Moment(time, 'HH:mm:ss')

}

export function toDateTime(datetime) {
  return Moment(datetime, 'YYYY-MM-DD HH:mm:ss')
}

export function getDateTime(dateString) {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function getTime(date) {
  if (typeof date === 'string' || date instanceof String) {
    return date;
  } else {
    if ((new Date(date)).toString() !== "Invalid Date") {
      return Moment(date).format("HH:mm:ss");
    } else {
      return Moment(date * 1).format("HH:mm:ss");
    }
  }

}
