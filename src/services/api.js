import axios from 'axios';

const API_BASE = 'http://localhost:8080/api/documents';

// 1. Upload the file and return the saved Document object (which includes the ID)
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_BASE}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data; // Returns the full Document object (with ID)
};

// 2. Ask a question using the ID of the document already uploaded
export const askQuestion = async (docId, question) => {
  // We use URLSearchParams to send params correctly to your @RequestParam backend
  const params = new URLSearchParams();
  params.append('question', question);
  if (docId) params.append('id', docId);

  const response = await axios.post(`${API_BASE}/ask`, params);
  return response.data; // Returns the AI answer string
};