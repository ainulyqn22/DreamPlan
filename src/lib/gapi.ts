import { DatabaseState, Workspace, Dream, Blueprint, Checklist, Budget, SavingPlan, Journal, Mood, Gratitude, Reflection, GalleryItem } from '../types';

// Google Drive API endpoints
const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

// Google Sheets API endpoints
const SHEETS_API_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

// Google Calendar API endpoints
const CALENDAR_API_URL = 'https://www.googleapis.com/calendar/v3';

// Gmail API endpoints
const GMAIL_API_URL = 'https://gmail.googleapis.com/api/v1/users/me';

// Utility: Headers for Google API fetch
const getHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
});

/**
 * Searches for the DreamPlanner database spreadsheet.
 */
export async function findDatabaseSpreadsheet(token: string): Promise<string | null> {
  const q = encodeURIComponent("name = 'DreamPlanner_Database' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
  const res = await fetch(`${DRIVE_API_URL}/files?q=${q}&fields=files(id,name)`, {
    headers: getHeaders(token),
  });
  
  if (!res.ok) {
    throw new Error('Gagal mencari database di Google Drive');
  }
  
  const data = await res.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  return null;
}

/**
 * Creates a new DreamPlanner database spreadsheet with pre-defined sheets.
 */
export async function createDatabaseSpreadsheet(token: string): Promise<string> {
  const body = {
    properties: { title: 'DreamPlanner_Database' },
    sheets: [
      { properties: { title: 'workspaces' } },
      { properties: { title: 'dreams' } },
      { properties: { title: 'blueprints' } },
      { properties: { title: 'checklists' } },
      { properties: { title: 'budgets' } },
      { properties: { title: 'savings' } },
      { properties: { title: 'journals' } },
      { properties: { title: 'moods' } },
      { properties: { title: 'gratitude' } },
      { properties: { title: 'reflections' } },
      { properties: { title: 'gallery' } }
    ]
  };

  const res = await fetch(SHEETS_API_URL, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error('Gagal membuat spreadsheet database baru');
  }

  const data = await res.json();
  const spreadsheetId = data.spreadsheetId;

  // Initialize headers for each sheet
  const headersMap = {
    workspaces: ['id', 'name', 'created_at', 'updated_at'],
    dreams: ['id', 'workspace_id', 'name', 'category', 'description', 'status', 'created_at', 'updated_at'],
    blueprints: ['id', 'dream_id', 'step_number', 'title', 'description', 'status', 'created_at', 'updated_at'],
    checklists: ['id', 'blueprint_id', 'dream_id', 'title', 'due_date', 'completed', 'completed_at', 'created_at', 'updated_at', 'calendar_event_id'],
    budgets: ['id', 'dream_id', 'name', 'amount', 'actual', 'created_at', 'updated_at'],
    savings: ['id', 'dream_id', 'name', 'target_amount', 'current_amount', 'currency', 'due_date', 'created_at', 'updated_at'],
    journals: ['id', 'dream_id', 'title', 'content', 'image_url', 'drive_file_id', 'created_at', 'updated_at'],
    moods: ['id', 'score', 'note', 'date', 'created_at', 'updated_at'],
    gratitude: ['id', 'content', 'date', 'created_at', 'updated_at'],
    reflections: ['id', 'dream_id', 'type', 'questions_answers', 'created_at', 'updated_at'],
    gallery: ['id', 'dream_id', 'image_url', 'drive_file_id', 'caption', 'created_at', 'updated_at']
  };

  const updateData = Object.entries(headersMap).map(([sheetName, headers]) => ({
    range: `${sheetName}!A1`,
    values: [headers]
  }));

  const updateRes = await fetch(`${SHEETS_API_URL}/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: updateData
    })
  });

  if (!updateRes.ok) {
    throw new Error('Gagal menulis header database');
  }

  return spreadsheetId;
}

/**
 * Loads entire DatabaseState from the Google Sheet.
 */
export async function loadDatabaseState(spreadsheetId: string, token: string): Promise<DatabaseState> {
  const sheets = [
    'workspaces', 'dreams', 'blueprints', 'checklists', 'budgets',
    'savings', 'journals', 'moods', 'gratitude', 'reflections', 'gallery'
  ];
  
  const rangesQuery = sheets.map(s => `ranges=${s}!A:Z`).join('&');
  const res = await fetch(`${SHEETS_API_URL}/${spreadsheetId}/values:batchGet?${rangesQuery}&valueRenderOption=UNFORMATTED_VALUE`, {
    headers: getHeaders(token),
  });

  if (!res.ok) {
    throw new Error('Gagal membaca data dari Google Sheets');
  }

  const data = await res.json();
  const valueRanges = data.valueRanges || [];

  const parseSheet = <T>(sheetName: string, mapper: (row: any[], headers: string[]) => T): T[] => {
    const rangeObj = valueRanges.find((r: any) => r.range.startsWith(`'${sheetName}'`) || r.range.startsWith(sheetName));
    if (!rangeObj || !rangeObj.values || rangeObj.values.length <= 1) {
      return [];
    }
    const headers = rangeObj.values[0];
    return rangeObj.values.slice(1).map((row: any[]) => mapper(row, headers));
  };

  // Helper to map values correctly by header index
  const getVal = (row: any[], headers: string[], columnName: string, fallback: any = '') => {
    const idx = headers.indexOf(columnName);
    if (idx === -1 || row[idx] === undefined) return fallback;
    return row[idx];
  };

  const state: DatabaseState = {
    workspaces: parseSheet<Workspace>('workspaces', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      name: String(getVal(row, h, 'name')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    dreams: parseSheet<Dream>('dreams', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      workspace_id: String(getVal(row, h, 'workspace_id')),
      name: String(getVal(row, h, 'name')),
      category: String(getVal(row, h, 'category')),
      description: String(getVal(row, h, 'description')),
      status: String(getVal(row, h, 'status')) as any,
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    blueprints: parseSheet<Blueprint>('blueprints', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      step_number: Number(getVal(row, h, 'step_number', 1)),
      title: String(getVal(row, h, 'title')),
      description: String(getVal(row, h, 'description')),
      status: String(getVal(row, h, 'status', 'pending')) as any,
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    checklists: parseSheet<Checklist>('checklists', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      blueprint_id: String(getVal(row, h, 'blueprint_id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      title: String(getVal(row, h, 'title')),
      due_date: String(getVal(row, h, 'due_date')),
      completed: String(getVal(row, h, 'completed')) === 'TRUE' || getVal(row, h, 'completed') === true,
      completed_at: getVal(row, h, 'completed_at') ? String(getVal(row, h, 'completed_at')) : null,
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
      calendar_event_id: getVal(row, h, 'calendar_event_id') ? String(getVal(row, h, 'calendar_event_id')) : null,
    })),

    budgets: parseSheet<Budget>('budgets', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      name: String(getVal(row, h, 'name')),
      amount: Number(getVal(row, h, 'amount', 0)),
      actual: Number(getVal(row, h, 'actual', 0)),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    savings: parseSheet<SavingPlan>('savings', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      name: String(getVal(row, h, 'name')),
      target_amount: Number(getVal(row, h, 'target_amount', 0)),
      current_amount: Number(getVal(row, h, 'current_amount', 0)),
      currency: String(getVal(row, h, 'currency', 'IDR')) as any,
      due_date: String(getVal(row, h, 'due_date')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    journals: parseSheet<Journal>('journals', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      title: String(getVal(row, h, 'title')),
      content: String(getVal(row, h, 'content')),
      image_url: String(getVal(row, h, 'image_url')),
      drive_file_id: String(getVal(row, h, 'drive_file_id')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    moods: parseSheet<Mood>('moods', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      score: Number(getVal(row, h, 'score', 3)),
      note: String(getVal(row, h, 'note')),
      date: String(getVal(row, h, 'date')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    gratitude: parseSheet<Gratitude>('gratitude', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      content: String(getVal(row, h, 'content')),
      date: String(getVal(row, h, 'date')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    reflections: parseSheet<Reflection>('reflections', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      type: String(getVal(row, h, 'type')) as any,
      questions_answers: String(getVal(row, h, 'questions_answers')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),

    gallery: parseSheet<GalleryItem>('gallery', (row, h) => ({
      id: String(getVal(row, h, 'id')),
      dream_id: String(getVal(row, h, 'dream_id')),
      image_url: String(getVal(row, h, 'image_url')),
      drive_file_id: String(getVal(row, h, 'drive_file_id')),
      caption: String(getVal(row, h, 'caption')),
      created_at: String(getVal(row, h, 'created_at')),
      updated_at: String(getVal(row, h, 'updated_at')),
    })),
  };

  return state;
}

/**
 * Saves entire DatabaseState back to Google Sheets in one batch update.
 */
export async function saveDatabaseState(spreadsheetId: string, state: DatabaseState, token: string): Promise<void> {
  const sheetsConfig = [
    {
      sheet: 'workspaces',
      headers: ['id', 'name', 'created_at', 'updated_at'],
      rows: state.workspaces.map(w => [w.id, w.name, w.created_at, w.updated_at])
    },
    {
      sheet: 'dreams',
      headers: ['id', 'workspace_id', 'name', 'category', 'description', 'status', 'created_at', 'updated_at'],
      rows: state.dreams.map(d => [d.id, d.workspace_id, d.name, d.category, d.description, d.status, d.created_at, d.updated_at])
    },
    {
      sheet: 'blueprints',
      headers: ['id', 'dream_id', 'step_number', 'title', 'description', 'status', 'created_at', 'updated_at'],
      rows: state.blueprints.map(b => [b.id, b.dream_id, b.step_number, b.title, b.description, b.status, b.created_at, b.updated_at])
    },
    {
      sheet: 'checklists',
      headers: ['id', 'blueprint_id', 'dream_id', 'title', 'due_date', 'completed', 'completed_at', 'created_at', 'updated_at', 'calendar_event_id'],
      rows: state.checklists.map(c => [c.id, c.blueprint_id, c.dream_id, c.title, c.due_date, c.completed ? 'TRUE' : 'FALSE', c.completed_at || '', c.created_at, c.updated_at, c.calendar_event_id || ''])
    },
    {
      sheet: 'budgets',
      headers: ['id', 'dream_id', 'name', 'amount', 'actual', 'created_at', 'updated_at'],
      rows: state.budgets.map(b => [b.id, b.dream_id, b.name, b.amount, b.actual, b.created_at, b.updated_at])
    },
    {
      sheet: 'savings',
      headers: ['id', 'dream_id', 'name', 'target_amount', 'current_amount', 'currency', 'due_date', 'created_at', 'updated_at'],
      rows: state.savings.map(s => [s.id, s.dream_id, s.name, s.target_amount, s.current_amount, s.currency, s.due_date, s.created_at, s.updated_at])
    },
    {
      sheet: 'journals',
      headers: ['id', 'dream_id', 'title', 'content', 'image_url', 'drive_file_id', 'created_at', 'updated_at'],
      rows: state.journals.map(j => [j.id, j.dream_id, j.title, j.content, j.image_url, j.drive_file_id, j.created_at, j.updated_at])
    },
    {
      sheet: 'moods',
      headers: ['id', 'score', 'note', 'date', 'created_at', 'updated_at'],
      rows: state.moods.map(m => [m.id, m.score, m.note, m.date, m.created_at, m.updated_at])
    },
    {
      sheet: 'gratitude',
      headers: ['id', 'content', 'date', 'created_at', 'updated_at'],
      rows: state.gratitude.map(g => [g.id, g.content, g.date, g.created_at, g.updated_at])
    },
    {
      sheet: 'reflections',
      headers: ['id', 'dream_id', 'type', 'questions_answers', 'created_at', 'updated_at'],
      rows: state.reflections.map(r => [r.id, r.dream_id, r.type, r.questions_answers, r.created_at, r.updated_at])
    },
    {
      sheet: 'gallery',
      headers: ['id', 'dream_id', 'image_url', 'drive_file_id', 'caption', 'created_at', 'updated_at'],
      rows: state.gallery.map(g => [g.id, g.dream_id, g.image_url, g.drive_file_id, g.caption, g.created_at, g.updated_at])
    }
  ];

  const updateData = sheetsConfig.map(cfg => {
    // We clear the content below and write fresh
    // To keep it simple, we pad with empty rows so that we overwrite previous data
    const values = [cfg.headers, ...cfg.rows];
    // Fill with empty elements to clear potential extra older rows
    return {
      range: `${cfg.sheet}!A1:Z2000`,
      values: values
    };
  });

  // First clear sheets to avoid trailing old data if rows count decreased
  for (const cfg of sheetsConfig) {
    await fetch(`${SHEETS_API_URL}/${spreadsheetId}/values/${cfg.sheet}!A2:Z2000:clear`, {
      method: 'POST',
      headers: getHeaders(token),
    });
  }

  // Then write
  const res = await fetch(`${SHEETS_API_URL}/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: updateData
    })
  });

  if (!res.ok) {
    throw new Error('Gagal menyimpan data ke Google Sheets');
  }
}

/**
 * Searches for a folder by name, optionally under a parent.
 */
export async function findFolder(name: string, parentId: string | null = null, token: string): Promise<string | null> {
  let query = `name = '${name}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  if (parentId) {
    query += ` and '${parentId}' in parents`;
  }
  const q = encodeURIComponent(query);
  const res = await fetch(`${DRIVE_API_URL}/files?q=${q}&fields=files(id,name)`, {
    headers: getHeaders(token),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.files && data.files.length > 0 ? data.files[0].id : null;
}

/**
 * Creates a folder on Drive, optionally under a parent.
 */
export async function createFolder(name: string, parentId: string | null = null, token: string): Promise<string> {
  const body: any = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    body.parents = [parentId];
  }

  const res = await fetch(`${DRIVE_API_URL}/files`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Gagal membuat folder: ${name}`);
  }

  const data = await res.json();
  return data.id;
}

/**
 * Sets up folder structure:
 * DreamPlanner/
 *   <category>/
 *     <dream_name>/
 *       Blueprint/
 *       Gallery/
 *       Journal/
 *       MemoryBox/
 */
export async function setupDriveStructure(
  token: string,
  category: string,
  dreamName: string
): Promise<{
  rootId: string;
  categoryId: string;
  dreamId: string;
  subfolders: Record<string, string>;
}> {
  // 1. Root folder
  let rootId = await findFolder('DreamPlanner', null, token);
  if (!rootId) {
    rootId = await createFolder('DreamPlanner', null, token);
  }

  // 2. Category folder
  let categoryId = await findFolder(category, rootId, token);
  if (!categoryId) {
    categoryId = await createFolder(category, rootId, token);
  }

  // 3. Dream folder
  const cleanDreamName = dreamName.replace(/[\\/:*?"<>|]/g, ''); // sanitize filename
  let dreamId = await findFolder(cleanDreamName, categoryId, token);
  if (!dreamId) {
    dreamId = await createFolder(cleanDreamName, categoryId, token);
  }

  // 4. Subfolders
  const subfoldersNames = ['Blueprint', 'Gallery', 'Journal', 'MemoryBox'];
  const subfolders: Record<string, string> = {};

  for (const name of subfoldersNames) {
    let subId = await findFolder(name, dreamId, token);
    if (!subId) {
      subId = await createFolder(name, dreamId, token);
    }
    subfolders[name] = subId;
  }

  return { rootId, categoryId, dreamId, subfolders };
}

/**
 * Uploads an image or file to Google Drive under a specific folder.
 */
export async function uploadFileToDrive(
  file: File,
  folderId: string,
  token: string
): Promise<{ fileId: string; webViewLink: string }> {
  const metadata = {
    name: file.name,
    parents: [folderId],
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  const res = await fetch(`${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=id,webViewLink`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Gagal mengunggah file ${file.name} ke Google Drive`);
  }

  const data = await res.json();
  return {
    fileId: data.id,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
  };
}

/**
 * Downloads a file from Google Drive as a local object URL.
 * Allows displaying Google Drive hosted images in React with Auth header.
 */
export async function fetchDriveFileAsUrl(fileId: string, token: string): Promise<string> {
  const res = await fetch(`${DRIVE_API_URL}/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Gagal mengambil file gambar dari Drive');
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

/**
 * Creates an event in Google Calendar primary calendar.
 */
export async function createCalendarEvent(
  token: string,
  title: string,
  description: string,
  dueDate: string
): Promise<string> {
  const body = {
    summary: title,
    description: description,
    start: {
      date: dueDate, // For all-day event
    },
    end: {
      date: dueDate,
    },
    reminders: {
      useDefault: true,
    },
  };

  const res = await fetch(`${CALENDAR_API_URL}/calendars/primary/events`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error('Gagal membuat event di Google Calendar');
  }

  const data = await res.json();
  return data.id;
}

/**
 * Deletes a scheduled event in Google Calendar.
 */
export async function deleteCalendarEvent(token: string, eventId: string): Promise<void> {
  const res = await fetch(`${CALENDAR_API_URL}/calendars/primary/events/${eventId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok && res.status !== 404) {
    throw new Error('Gagal menghapus event di Google Calendar');
  }
}

/**
 * Helper to build and send raw MIME email via Gmail API.
 */
export async function sendGmailReport(
  token: string,
  recipientEmail: string,
  subject: string,
  htmlBody: string
): Promise<void> {
  // Construct a basic MIME Message
  const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
  const emailLines = [
    `To: ${recipientEmail}`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${utf8Subject}`,
    '',
    htmlBody,
  ];
  
  const email = emailLines.join('\r\n');
  
  // Safe base64url encoding
  const base64SafeEmail = btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch(`${GMAIL_API_URL}/messages/send`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify({
      raw: base64SafeEmail,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    console.error('Gmail send error details:', err);
    throw new Error('Gagal mengirim email laporan melalui Gmail');
  }
}
