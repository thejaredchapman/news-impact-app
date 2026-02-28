// Federal Register API client - No API key needed
const BASE_URL = 'https://www.federalregister.gov/api/v1';
const TRUMP_START = '2025-01-20';

function buildParams(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    }
  }
  return parts.join('&');
}

export async function fetchExecutiveOrders(page = 1, perPage = 20) {
  const params = buildParams({
    'conditions[presidential_document_type]': 'executive_order',
    'conditions[publication_date][gte]': TRUMP_START,
    'conditions[president]': 'donald-trump',
    'per_page': perPage,
    'page': page,
    'order': '-publication_date',
  });
  const res = await fetch(`${BASE_URL}/documents?${params}`);
  if (!res.ok) throw new Error(`Federal Register API error: ${res.status}`);
  return res.json();
}

export async function fetchPresidentialDocuments(page = 1, perPage = 20) {
  const params = buildParams({
    'conditions[president]': 'donald-trump',
    'conditions[publication_date][gte]': TRUMP_START,
    'conditions[type]': 'PRESDOCU',
    'per_page': perPage,
    'page': page,
    'order': '-publication_date',
  });
  const res = await fetch(`${BASE_URL}/documents?${params}`);
  if (!res.ok) throw new Error(`Federal Register API error: ${res.status}`);
  return res.json();
}

export async function fetchFederalRules(page = 1, perPage = 20) {
  const params = buildParams({
    'conditions[type]': 'RULE',
    'conditions[publication_date][gte]': TRUMP_START,
    'per_page': perPage,
    'page': page,
    'order': '-publication_date',
  });
  const res = await fetch(`${BASE_URL}/documents?${params}`);
  if (!res.ok) throw new Error(`Federal Register API error: ${res.status}`);
  return res.json();
}

export function normalizeDocument(doc) {
  return {
    id: doc.document_number,
    title: doc.title || 'Untitled Document',
    abstract: doc.abstract || '',
    description: doc.abstract || '',
    content: `${doc.title} ${doc.abstract || ''}`,
    date: doc.signing_date || doc.publication_date,
    publicationDate: doc.publication_date,
    type: doc.presidential_document_type || doc.document_type || 'Document',
    pdfUrl: doc.pdf_url,
    htmlUrl: doc.html_url,
    eoNumber: doc.executive_order_number,
    source: 'Federal Register',
  };
}
