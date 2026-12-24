// api.js
import axios from '~/plugins/core/axios';
import store from '~/store';
class Api {


  async getCountryData(timestamp) {
    try {
      const response = await axios.get(`/api/country/${timestamp}`);
      store.commit('ELECTION_DATA', response.data);
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getSectionData(zoneID, timestamp) {
    try {
      const response = await axios.get(`/api/zone/${zoneID}/${timestamp}`);

      store.commit('ELECTION_DATA', response.data);
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getAimagDuuregData(aimagID, timestamp) {
    try {
      const response = await axios.get(`/api/aimag/${aimagID}/${timestamp}`);

      store.commit('ELECTION_DATA', response.data);
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }


  async getSectorCountryData(timestamp) {
    try {
      const response = await axios.get(`/api/sector-country/${timestamp}`);
      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getSectorSectionData(zoneID, timestamp) {
    try {
      const response = await axios.get(`/api/sector-zone/${zoneID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getSectorAimagDuuregData(aimagID, timestamp) {
    try {
      const response = await axios.get(`/api/sector-aimag/${aimagID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getMailchinCountryData(timestamp) {
    try {
      const response = await axios.get(`/api/malchin-country/${timestamp}`);
      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getMailchinSectionData(zoneID, timestamp) {
    try {
      const response = await axios.get(`/api/malchin-zone/${zoneID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getMailchinAimagDuuregData(aimagID, timestamp) {
    try {
      const response = await axios.get(`/api/malchin-aimag/${aimagID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getTursunCountryData(timestamp) {
    try {
      const response = await axios.get(`/api/tursun-country/${timestamp}`);
      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getTursunSectionData(zoneID, timestamp) {
    try {
      const response = await axios.get(`/api/tursun-zone/${zoneID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }
  async getTursunAimagDuuregData(aimagID, timestamp) {
    try {
      const response = await axios.get(`/api/tursun-aimag/${aimagID}/${timestamp}`);

      return response.data
    } catch (error) {
      console.error('Failed to fetch country data:', error);
      throw error;
    }
  }

}

export default new Api();
