const CLIENT_ID = '514538053512-se7bu1ipfeojol8b79m67bift77d7c1f.apps.googleusercontent.com';
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

let tokenClient;
let accessToken = null;
let tokenExpiration = null;

export const initGoogleDrive = (callback) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
        tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPES,
            callback: (response) => {
                if (response.error !== undefined) {
                    throw (response);
                }
                accessToken = response.access_token;
                tokenExpiration = Date.now() + (response.expires_in * 1000);
                if (callback) callback(accessToken);
            },
        });
    };
    document.body.appendChild(script);
};

export const handleLogin = () => {
    if (tokenClient) {
        tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
        console.error('Google Identity Services not initialized');
    }
};

export const isTokenValid = () => {
    return accessToken && tokenExpiration && Date.now() < tokenExpiration;
};

export const uploadBackup = async (data, fileName = 'dananeer_backup.json') => {
    if (!accessToken) throw new Error('No access token');

    const fileContent = JSON.stringify(data);
    const file = new Blob([fileContent], { type: 'application/json' });
    const metadata = {
        name: fileName,
        mimeType: 'application/json',
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    // Search for existing file to update
    const searchResponse = await fetch(`https://www.googleapis.com/drive/v3/files?q=name='${fileName}' and trashed=false`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    const searchData = await searchResponse.json();

    let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
    let method = 'POST';

    if (searchData.files && searchData.files.length > 0) {
        // Update existing file
        const fileId = searchData.files[0].id;
        url = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`;
        method = 'PATCH';
    }

    const response = await fetch(url, {
        method: method,
        headers: { Authorization: `Bearer ${accessToken}` },
        body: form,
    });

    if (!response.ok) throw new Error('Upload failed');
    return await response.json();
};

export const listBackups = async () => {
    if (!accessToken) throw new Error('No access token');

    // Look for our specific file or all JSONs? Let's look for our specific filename first.
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?q=name='dananeer_backup.json' and trashed=false&fields=files(id, name, createdTime, modifiedTime, size)`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (!response.ok) throw new Error('List failed');
    const data = await response.json();
    return data.files;
};

export const downloadBackup = async (fileId) => {
    if (!accessToken) throw new Error('No access token');

    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (!response.ok) throw new Error('Download failed');
    return await response.json();
};
