// src/constants/apiConstants.js

// const BASE_URL = 'http://49.206.197.66:8004';
// const API_VERSION = '';

// export const API_ENDPOINTS = {
//   GEOFENCE: {
//     CREATE: `${BASE_URL}${API_VERSION}/tracking_app/geofence/create/`,
//     LIST: `${BASE_URL}${API_VERSION}/tracking_app/geofence/list/`,
//     UPDATE: (id) => `${BASE_URL}${API_VERSION}/tracking_app/geofence/${id}/update/`,
//     DELETE: (id) => `${BASE_URL}${API_VERSION}/tracking_app/geofence/${id}/delete/`
//   }
// };

// src/constants/apiConstants.js

// const BASE_URL = 'http://49.206.197.66:8004';
// const API_VERSION = '/v1'; // Make sure it starts with '/'

// export const API_ENDPOINTS = {
//   GEOFENCE: {
//     CREATE: `${BASE_URL}${API_VERSION}/tracking_app/geofence/create/`
//   }
// };




//*   chitti bro code


import axios from 'axios';

const API_BASE_URL = 'http://49.206.197.66:8004';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  // withCredentials: true // Uncomment if cookies or sessions are used
});

// Interceptors for debugging
api.interceptors.request.use(config => {
  console.log('[API Request]', config.method.toUpperCase(), config.url);
  console.log('Request Headers:', config.headers);
  return config;
}, error => {
  console.error('[API Request Error]', error);
  return Promise.reject(error);
});

api.interceptors.response.use(response => {
  console.log('[API Response]', response.status, response.config.url);
  console.log('Response Data:', response.data);
  return response;
}, error => {
  console.error('[API Response Error]', {
    url: error.config?.url,
    status: error.response?.status,
    message: error.message,
    responseData: error.response?.data
  });
  return Promise.reject(error);
});

export const vehicleApi = {
  /**
   * Fetches all vehicles from the API
   * @returns {Promise<Array>} Array of vehicle objects
   */
  getAllVehicles: async () => {
    try {
      const response = await api.get('/tracking_app/devices/');

      let devices = [];
      if (Array.isArray(response.data)) {
        devices = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        devices = response.data.data;
      } else if (response.data) {
        devices = [response.data];
      }

      return devices.map(device => ({
        id: device.id,
        deviceId: device.device_id, // Added for tracking
        name: device.name || `Vehicle ${device.id}`,
        ident: device.ident || `ID-${device.id}`,
        deviceTypeId: device.device_type_id || null,
        mobileNumber: device.mobile_number || ''
      }));
      
    } catch (error) {
      console.error('[getAllVehicles] Error:', {
        message: error.message,
        stack: error.stack,
        response: error.response?.data
      });
      throw new Error(error.response?.data?.message || 'Failed to load vehicles. Please check console for details.');
    }
  },

  /**
   * Fetches tracking data for a specific device
   * @param {number} deviceId - ID of the device to track
   * @param {string} fromDate - Start date in 'YYYY-MM-DD HH:mm:ss' format
   * @param {string} toDate - End date in 'YYYY-MM-DD HH:mm:ss' format
   * @returns {Promise<Array>} Array of tracking points
   */
  getDeviceTracking: async (deviceId, fromDate, toDate) => {
    try {
      const response = await api.get('/tracking_app/device-tracking/', {
        params: {
          device_id: deviceId,
          from_date: fromDate,
          to_date: toDate
        }
      });

      if (!response.data) throw new Error('No data received');

      const trackingData = Array.isArray(response.data) ? response.data : [response.data];

      return trackingData.map(point => ({
        ...point,
        timestamp: point.timestamp ? point.timestamp * 1000 : Date.now()
      }));
    } catch (error) {
      console.error('API Error in getDeviceTracking:', {
        error: error.message,
        params: { deviceId, fromDate, toDate },
        response: error.response?.data
      });
      throw new Error(error.response?.data?.message || 'Failed to load tracking data');
    }
  },

  /**
   * Updates a device by its ID
   * @param {number} id - The ID of the device to update
   * @param {object} payload - The fields to update (e.g., name, mobile_number, etc.)
   * @returns {Promise<object>} The updated device object
   */
  updateDevice: async (id, payload) => {
    try {
      const response = await api.patch(`/tracking_app/devices/${id}/`, payload);

      console.log('[updateDevice] Success:', response.data);
      return response.data;
    } catch (error) {
      console.error('[updateDevice] Error:', {
        message: error.message,
        payload,
        id,
        response: error.response?.data
      });
      throw new Error(error.response?.data?.message || 'Failed to update device');
    }
  }
};
