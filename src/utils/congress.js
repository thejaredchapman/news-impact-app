// Congress.gov API client
const BASE_URL = 'https://api.congress.gov/v3';

function getApiKey() {
  return import.meta.env.VITE_CONGRESS_API_KEY || localStorage.getItem('congressApiKey') || '';
}

async function congressFetch(endpoint, params = {}) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Congress.gov API key not set. Please add it in Settings.');

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('format', 'json');
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value);
    }
  }

  const res = await fetch(url.toString());
  if (res.status === 403) throw new Error('Invalid Congress.gov API key. Please check your key in Settings.');
  if (!res.ok) throw new Error(`Congress.gov API error: ${res.status}`);
  return res.json();
}

export async function fetchBills(offset = 0, limit = 20) {
  const data = await congressFetch('/bill/119', { offset, limit, sort: 'updateDate+desc' });
  return data;
}

export async function fetchBillDetail(type, number) {
  const data = await congressFetch(`/bill/119/${type.toLowerCase()}/${number}`);
  return data.bill || data;
}

export async function fetchBillActions(type, number) {
  const data = await congressFetch(`/bill/119/${type.toLowerCase()}/${number}/actions`);
  return data.actions || [];
}

export async function fetchBillSummaries(type, number) {
  const data = await congressFetch(`/bill/119/${type.toLowerCase()}/${number}/summaries`);
  return data.summaries || [];
}

export async function fetchBillText(type, number) {
  const data = await congressFetch(`/bill/119/${type.toLowerCase()}/${number}/text`);
  return data.textVersions || [];
}

export async function fetchBillSubjects(type, number) {
  const data = await congressFetch(`/bill/119/${type.toLowerCase()}/${number}/subjects`);
  return data.subjects || data;
}

export function normalizeBill(bill) {
  const latestAction = bill.latestAction || {};
  return {
    id: `${bill.type}-${bill.number}`,
    type: bill.type || 'HR',
    number: bill.number,
    title: bill.title || 'Untitled Bill',
    description: bill.title || '',
    content: `${bill.title} ${latestAction.text || ''}`,
    sponsor: bill.sponsors?.[0]?.fullName || bill.sponsor?.fullName || 'Unknown',
    sponsorParty: bill.sponsors?.[0]?.party || bill.sponsor?.party || '',
    sponsorState: bill.sponsors?.[0]?.state || bill.sponsor?.state || '',
    introducedDate: bill.introducedDate,
    latestActionDate: latestAction.actionDate,
    latestActionText: latestAction.text || '',
    congress: bill.congress || 119,
    originChamber: bill.originChamber || '',
    url: bill.url,
    source: 'Congress.gov',
  };
}

export function getBillStatus(actions) {
  if (!actions || actions.length === 0) return 'Introduced';

  const actionTexts = actions.map(a => (a.text || '').toLowerCase());

  if (actionTexts.some(t => t.includes('became public law') || t.includes('signed by president'))) return 'Signed into Law';
  if (actionTexts.some(t => t.includes('vetoed'))) return 'Vetoed';
  if (actionTexts.some(t => t.includes('passed senate') && t.includes('passed house'))) return 'Passed Both Chambers';
  if (actionTexts.some(t => t.includes('passed senate'))) return 'Passed Senate';
  if (actionTexts.some(t => t.includes('passed house') || t.includes('passed/agreed to in house'))) return 'Passed House';
  if (actionTexts.some(t => t.includes('reported by') || t.includes('ordered to be reported'))) return 'In Committee';
  if (actionTexts.some(t => t.includes('referred to'))) return 'Referred to Committee';

  return 'Introduced';
}

export function hasCongressApiKey() {
  return !!getApiKey();
}

export function setCongressApiKey(key) {
  localStorage.setItem('congressApiKey', key);
}
