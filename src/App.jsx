import { useState } from 'react';
import axios from 'axios';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedDocId, setUploadedDocId] = useState(null); // Tracks the ID after successful upload

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploadedDocId(null); // Reset ID if user changes file
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadedDocId(null);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() && !selectedFile) return;

    // 1. Add user message to UI
    const userMsg = { text: input || `[Attached File: ${selectedFile.name}]`, sender: 'user' };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setInput('');

    try {
      let currentDocId = uploadedDocId;

      // 2. Upload file if one is selected and not yet uploaded
      if (selectedFile && !uploadedDocId) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const uploadRes = await axios.post('http://localhost:8080/api/documents/upload', formData);
        currentDocId = uploadRes.data.id; // Assuming backend returns { "id": 1, ... }
        setUploadedDocId(currentDocId);
      }

      // 3. Send question to /ask endpoint
      const params = new URLSearchParams();
      params.append('question', input);
      if (currentDocId) params.append('id', currentDocId);

      const botRes = await axios.post(`http://localhost:8080/api/documents/ask`, params);

      // 4. Add bot response to UI
      setMessages((prev) => [...prev, { text: botRes.data, sender: 'bot' }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { text: "⚠️ Error processing request: " + (error.response?.data || error.message), sender: 'bot' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl border border-gray-100 p-6 font-sans">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center tracking-tight">
        OmniMind AI — Document Sandbox
      </h2>

      {/* Upload Zone */}
      <div className="mb-6">
        {!selectedFile ? (
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:bg-gray-100/70 transition duration-200 cursor-pointer group">
            <div className="flex flex-col items-center justify-center pt-3 pb-4">
              <p className="text-sm font-medium text-gray-600 group-hover:text-gray-800 transition">
                Click to upload or drag & drop documents
              </p>
              <p className="text-xs text-gray-400 mt-1">PDF, TXT, or DOCX formats accepted</p>
            </div>
            <input type="file" className="hidden" accept=".pdf,.txt,.docx" onChange={handleFileChange} />
          </label>
        ) : (
          <div className="flex items-center justify-between w-full p-4 border border-emerald-100 rounded-xl bg-emerald-50/50 transition">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📄</span>
              <div>
                <p className="text-sm font-semibold text-gray-800 truncate max-w-sm">{selectedFile.name}</p>
                <p className="text-xs text-emerald-600">{uploadedDocId ? "Parsed & Ready" : "Ready to upload"}</p>
              </div>
            </div>
            <button onClick={handleRemoveFile} className="text-xs font-semibold text-red-500 hover:text-red-700 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-100 transition">
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Chat History */}
      <div className="h-96 overflow-y-auto border border-gray-100 rounded-xl p-4 mb-4 bg-gray-50/50 space-y-4 shadow-inner">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <span className={`max-w-md px-4 py-2.5 text-sm shadow-sm transition whitespace-pre-line ${
                msg.sender === 'user' ? 'bg-blue-600 text-white rounded-2xl rounded-tr-none' : 'bg-white text-gray-800 rounded-2xl rounded-tl-none border border-gray-100'
            }`}>
              {msg.text}
            </span>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start items-center gap-2">
            <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
            <p className="text-xs text-gray-400 italic">OmniMind is processing...</p>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={selectedFile ? 'Ask questions about this doc...' : 'Ask Gemini anything...'}
          className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition placeholder-gray-400"
        />
        <button type="submit" className="px-6 py-2.5 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/10 transition duration-200">
          Send
        </button>
      </form>
    </div>
  );
}

export default App;