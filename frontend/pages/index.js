import { useState } from 'react';
import { useAuth } from '../utils/auth';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Home() {
  const { user, login, logout } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? '/login' : '/register';
      const response = await axios.post(`${API_URL}${endpoint}`, formData);
      
      if (isLogin) {
        login(response.data.token, response.data.username);
      } else {
        alert('Registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (error) {
      alert(error.response?.data?.error || 'An error occurred');
    }
  };

  if (user) {
    return <Dashboard user={user} logout={logout} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6 text-center">
          {isLogin ? 'Login' : 'Register'}
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Username"
              className="w-full p-3 border rounded-lg"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              required
            />
          )}
          
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 border rounded-lg"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          
          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 border rounded-lg"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
          />
          
          <button
            type="submit"
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600"
          >
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        
        <p className="text-center mt-4">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-500 hover:underline"
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}

function Dashboard({ user, logout }) {
  const [sites, setSites] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchSites = async () => {
    try {
      const response = await axios.get(`${API_URL}/sites`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setSites(response.data);
    } catch (error) {
      console.error('Failed to fetch sites');
    }
  };

  const handleDeploy = async (file, siteName) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('site', file);
    formData.append('siteName', siteName);

    try {
      const response = await axios.post(`${API_URL}/deploy`, formData, {
        headers: { 
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      alert(`Site deployed! Visit: ${response.data.url}`);
      fetchSites();
    } catch (error) {
      alert('Deployment failed: ' + (error.response?.data?.error || 'Unknown error'));
    }
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Web Hosting Platform</h1>
          <div className="flex items-center space-x-4">
            <span>Welcome, {user.username}!</span>
            <button onClick={logout} className="text-red-500 hover:underline">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        <DeploySection onDeploy={handleDeploy} uploading={uploading} />
        <SitesList sites={sites} fetchSites={fetchSites} />
      </div>
    </div>
  );
}

function DeploySection({ onDeploy, uploading }) {
  const [siteName, setSiteName] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file && siteName) {
      onDeploy(file, siteName);
    } else {
      alert('Please enter a site name and select a zip file');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && siteName) {
      onDeploy(file, siteName);
    } else {
      alert('Please enter a site name');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold mb-4">Deploy New Site</h2>
      
      <input
        type="text"
        placeholder="Site Name"
        className="w-full p-3 border rounded-lg mb-4"
        value={siteName}
        onChange={(e) => setSiteName(e.target.value)}
      />
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        {uploading ? (
          <p>Deploying...</p>
        ) : (
          <>
            <p className="mb-4">Drag & drop your website zip file here</p>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="bg-blue-500 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-600"
            >
              Choose File
            </label>
          </>
        )}
      </div>
    </div>
  );
}

function SitesList({ sites, fetchSites }) {
  useState(() => {
    fetchSites();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Your Sites</h2>
      
      {sites.length === 0 ? (
        <p className="text-gray-500">No sites deployed yet.</p>
      ) : (
        <div className="space-y-4">
          {sites.map((site) => (
            <div key={site.id} className="border rounded-lg p-4">
              <h3 className="font-semibold">{site.site_name}</h3>
              <p className="text-gray-600">
                URL: <a 
                  href={`http://localhost:3001/${site.subdomain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline"
                >
                  http://localhost:3001/{site.subdomain}
                </a>
              </p>
              <p className="text-sm text-gray-500">
                Created: {new Date(site.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}