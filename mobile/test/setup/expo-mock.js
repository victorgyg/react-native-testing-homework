// Mock Expo's winter runtime which causes issues in Jest
global.__ExpoImportMetaRegistry = {
  register: () => {},
  load: () => {},
};

// Mock structuredClone if not available
if (typeof global.structuredClone === 'undefined') {
  global.structuredClone = (obj) => JSON.parse(JSON.stringify(obj));
}

// Prevent Expo from trying to import files outside test scope
jest.mock('expo/src/winter/runtime.native', () => ({}), { virtual: true });
jest.mock('expo/src/winter/installGlobal', () => ({}), { virtual: true });
