const fs = require('fs-extra');
const path = require('path');
const extractZip = require('extract-zip');
const { exec } = require('child_process');

class DeploymentService {
  constructor() {
    this.sitesDir = path.join(__dirname, '../../sites');
    this.uploadsDir = path.join(__dirname, '../../uploads');
  }

  async deployStaticSite(zipPath, subdomain) {
    const siteDir = path.join(this.sitesDir, subdomain);
    
    // Ensure sites directory exists
    await fs.ensureDir(this.sitesDir);
    
    // Remove existing site if it exists
    if (await fs.pathExists(siteDir)) {
      await fs.remove(siteDir);
    }
    
    // Extract zip to site directory
    await extractZip(zipPath, { dir: siteDir });
    
    // Validate deployment (check for index.html)
    const indexPath = path.join(siteDir, 'index.html');
    if (!await fs.pathExists(indexPath)) {
      throw new Error('No index.html found in uploaded files');
    }
    
    return {
      status: 'deployed',
      path: siteDir,
      url: `http://localhost:3001/${subdomain}`
    };
  }

  async deployBackendApp(zipPath, subdomain, appType = 'node') {
    const siteDir = path.join(this.sitesDir, subdomain);
    
    // Extract files
    await extractZip(zipPath, { dir: siteDir });
    
    // Create Dockerfile based on app type
    const dockerfile = this.generateDockerfile(appType);
    await fs.writeFile(path.join(siteDir, 'Dockerfile'), dockerfile);
    
    // Build and run container
    return new Promise((resolve, reject) => {
      const buildCmd = `docker build -t ${subdomain} ${siteDir}`;
      const runCmd = `docker run -d --name ${subdomain} -p 0:3000 ${subdomain}`;
      
      exec(`${buildCmd} && ${runCmd}`, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Deployment failed: ${error.message}`));
        } else {
          resolve({
            status: 'deployed',
            type: 'backend',
            container: subdomain
          });
        }
      });
    });
  }

  generateDockerfile(appType) {
    const dockerfiles = {
      node: `FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]`,
      
      python: `FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 3000
CMD ["python", "app.py"]`
    };
    
    return dockerfiles[appType] || dockerfiles.node;
  }

  async deleteSite(subdomain) {
    const siteDir = path.join(this.sitesDir, subdomain);
    
    // Stop and remove container if it exists
    exec(`docker stop ${subdomain} && docker rm ${subdomain}`, () => {});
    
    // Remove site files
    if (await fs.pathExists(siteDir)) {
      await fs.remove(siteDir);
    }
    
    return { status: 'deleted' };
  }
}

module.exports = new DeploymentService();