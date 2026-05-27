// =========================================================================
// Real-Time Sync & CRUD API Wrapper for PostgreSQL Backend
// =========================================================================

// Event name to broadcast local database updates instantly
const DB_UPDATE_EVENT = 'estateos-db-refetch';

// Helper to fetch authorization headers
function getHeaders() {
  const token = localStorage.getItem('estateos_jwt');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
}

/**
 * Subscribes to a data collection with background polling and instant local write sync.
 * Maintains identical signature to Firestore/LocalStorage wrapper to prevent any UI breakage!
 */
export const subscribeCollection = (
  collectionName: string,
  callback: (data: any[]) => void,
  ownerId?: string
): (() => void) => {
  let isSubscribed = true;

  const fetchData = async () => {
    try {
      const response = await fetch(`/api/data/${collectionName}`, {
        headers: getHeaders()
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          // Unauthenticated: deliver empty array
          callback([]);
          return;
        }
        throw new Error(`Failed to fetch ${collectionName}: ${response.statusText}`);
      }

      const data = await response.json();
      if (isSubscribed) {
        callback(data);
      }
    } catch (err) {
      console.error(`Error loading data for ${collectionName}:`, err);
    }
  };

  // 1. Initial Fetch
  fetchData();

  // 2. Set up dynamic background polling (polls every 4 seconds)
  const pollInterval = setInterval(() => {
    if (isSubscribed) fetchData();
  }, 4000);

  // 3. Set up event listener to refetch immediately upon any local database write!
  const handleLocalUpdate = () => {
    if (isSubscribed) fetchData();
  };
  window.addEventListener(DB_UPDATE_EVENT, handleLocalUpdate);

  // 4. Handle active user profile / authentication status changes
  const handleOwnerChanged = () => {
    if (isSubscribed) fetchData();
  };
  window.addEventListener('estateos-owner-changed', handleOwnerChanged);

  // Return teardown function
  return () => {
    isSubscribed = false;
    clearInterval(pollInterval);
    window.removeEventListener(DB_UPDATE_EVENT, handleLocalUpdate);
    window.removeEventListener('estateos-owner-changed', handleOwnerChanged);
  };
};

/**
 * Add a record via POST
 */
export const addRecord = async (
  collectionName: string,
  item: any,
  ownerId?: string
): Promise<string> => {
  try {
    const response = await fetch(`/api/data/${collectionName}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(item)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to add record.');
    }

    const savedRecord = await response.json();

    // Trigger instant refetch across all subscribers
    window.dispatchEvent(new CustomEvent(DB_UPDATE_EVENT));

    return savedRecord.id;
  } catch (err: any) {
    console.error(`addRecord error in ${collectionName}:`, err);
    throw err;
  }
};

/**
 * Update a record via PUT
 */
export const updateRecord = async (
  collectionName: string,
  id: string,
  updates: any
): Promise<void> => {
  try {
    const response = await fetch(`/api/data/${collectionName}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to update record.');
    }

    // Trigger instant refetch across all subscribers
    window.dispatchEvent(new CustomEvent(DB_UPDATE_EVENT));
  } catch (err: any) {
    console.error(`updateRecord error in ${collectionName}:`, err);
    throw err;
  }
};

/**
 * Delete a record via DELETE
 */
export const deleteRecord = async (
  collectionName: string,
  id: string
): Promise<void> => {
  try {
    const response = await fetch(`/api/data/${collectionName}/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to delete record.');
    }

    // Trigger instant refetch across all subscribers
    window.dispatchEvent(new CustomEvent(DB_UPDATE_EVENT));
  } catch (err: any) {
    console.error(`deleteRecord error in ${collectionName}:`, err);
    throw err;
  }
};
