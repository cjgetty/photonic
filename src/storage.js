const databaseName = 'photonic';
const storeName = 'studies';
const studyKey = 'first-light';

async function withStudyStore(mode, operation) {
  const database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = operation(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function saveStudy(study) {
  return withStudyStore('readwrite', (store) => store.put(study, studyKey));
}

export function loadStudy() {
  return withStudyStore('readonly', (store) => store.get(studyKey));
}
