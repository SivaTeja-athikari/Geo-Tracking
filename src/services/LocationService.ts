import RNFS from 'react-native-fs';
import Share from 'react-native-share';

const FILE_PATH = RNFS.DocumentDirectoryPath + '/locations.json';

const LocationService = {
  async saveLocation(data: { latitude: number; longitude: number; timestamp: string; accuracy: number; }) {
    try {
      let existing = [];
      if (await RNFS.exists(FILE_PATH)) {
        const content = await RNFS.readFile(FILE_PATH);
        existing = JSON.parse(content);
      }
      existing.push(data);
      await RNFS.writeFile(FILE_PATH, JSON.stringify(existing), 'utf8');
    } catch (err) {
      console.error('Save error', err);
    }
  },

  async getAllLocations() {
    try {
      if (await RNFS.exists(FILE_PATH)) {
        const content = await RNFS.readFile(FILE_PATH);
        return JSON.parse(content);
      }
      return [];
    } catch (err) {
      console.error('Read error', err);
      return [];
    }
  },

  async exportToFile() {
    try {
      return await RNFS.exists(FILE_PATH);
    } catch (err) {
      console.error('Export error', err);
      return false;
    }
  },

  async shareLocationData() {
    try {
      if (await RNFS.exists(FILE_PATH)) {
        await Share.open({
          url: 'file://' + FILE_PATH,
          type: 'application/json',
          title: 'Share location data',
        });
      }
    } catch (err) {
      console.error('Share error', err);
    }
  }
};

export default LocationService;
