// api.js
import { reactive } from 'vue';
import axios from '~/plugins/core/axios';
import store from '~/store';

// Газрын зургийн мөрүүдийн (store.electionData) татаж буй төлөв — самбарын блокууд уншина.
export const electionStatus = reactive({
  requested: false,
  loading: false,
  error: false,
});

let electionSeq = 0;
let lastElectionUrl = null;

const hasDate = (timestamp) => timestamp !== null && timestamp !== undefined;

async function get(url) {
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error(`API алдаа: ${url}`, error);
    throw error;
  }
}

// Store-д бичдэг хүсэлтүүд: зөвхөн хамгийн сүүлийн хүсэлтийн хариуг commit хийнэ.
async function loadElection(url) {
  const seq = ++electionSeq;
  lastElectionUrl = url;
  electionStatus.loading = true;
  electionStatus.error = false;
  try {
    const data = await get(url);
    if (!Array.isArray(data)) throw new Error(`Жагсаалт ирсэнгүй: ${url}`);
    if (seq === electionSeq) store.commit('ELECTION_DATA', data);
    return data;
  } catch (error) {
    if (seq === electionSeq) electionStatus.error = true;
    throw error;
  } finally {
    if (seq === electionSeq) electionStatus.loading = false;
  }
}

function election(path, timestamp) {
  electionStatus.requested = true;
  if (!hasDate(timestamp)) return Promise.resolve(null);
  return loadElection(`${path}/${timestamp}`);
}

function category(path, timestamp) {
  if (!hasDate(timestamp)) return Promise.resolve(null);
  return get(`${path}/${timestamp}`);
}

class Api {
  getCountryData(timestamp) {
    return election('/api/country', timestamp);
  }
  // Нийслэл: Улаанбаатарын бүсүүд (8–13)
  getCapitalData(timestamp) {
    return election('/api/capital', timestamp);
  }
  getSectionData(zoneID, timestamp) {
    return election(`/api/zone/${zoneID}`, timestamp);
  }
  getAimagDuuregData(aimagID, timestamp) {
    return election(`/api/aimag/${aimagID}`, timestamp);
  }
  retryElectionData() {
    return lastElectionUrl ? loadElection(lastElectionUrl).catch(() => null) : Promise.resolve(null);
  }

  getSectorCountryData(timestamp) {
    return category('/api/sector-country', timestamp);
  }
  getSectorCapitalData(timestamp) {
    return category('/api/sector-capital', timestamp);
  }
  getSectorSectionData(zoneID, timestamp) {
    return category(`/api/sector-zone/${zoneID}`, timestamp);
  }
  getSectorAimagDuuregData(aimagID, timestamp) {
    return category(`/api/sector-aimag/${aimagID}`, timestamp);
  }
  getMailchinCountryData(timestamp) {
    return category('/api/malchin-country', timestamp);
  }
  getMailchinCapitalData(timestamp) {
    return category('/api/malchin-capital', timestamp);
  }
  getMailchinSectionData(zoneID, timestamp) {
    return category(`/api/malchin-zone/${zoneID}`, timestamp);
  }
  getMailchinAimagDuuregData(aimagID, timestamp) {
    return category(`/api/malchin-aimag/${aimagID}`, timestamp);
  }
  getTursunCountryData(timestamp) {
    return category('/api/tursun-country', timestamp);
  }
  getTursunCapitalData(timestamp) {
    return category('/api/tursun-capital', timestamp);
  }
  getTursunSectionData(zoneID, timestamp) {
    return category(`/api/tursun-zone/${zoneID}`, timestamp);
  }
  getTursunAimagDuuregData(aimagID, timestamp) {
    return category(`/api/tursun-aimag/${aimagID}`, timestamp);
  }
}

export default new Api();
