const fs = require('fs');
const path = require('path');
const { createSeedData } = require('./seedData');

function resolveDataFilePath() {
  if (process.env.DATA_FILE) {
    return path.resolve(process.env.DATA_FILE);
  }
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join('/tmp', 'kisii-academy-db.json');
  }
  return path.join(process.cwd(), 'data', 'academy-db.json');
}

class AcademyStore {
  constructor() {
    this.memoryFallback = null;
  }

  getFilePath() {
    return resolveDataFilePath();
  }

  read() {
    const filePath = this.getFilePath();
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        if (raw.trim()) {
          const parsed = JSON.parse(raw);
          this.memoryFallback = parsed;
          return parsed;
        }
      }
    } catch {
      if (this.memoryFallback) {
        return this.memoryFallback;
      }
    }

    const seeded = createSeedData();
    this.write(seeded);
    return seeded;
  }

  write(data) {
    this.memoryFallback = data;
    const filePath = this.getFilePath();
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch {
      // Keep memoryFallback active in read-only environments
    }
    return data;
  }

  update(mutator) {
    const current = this.read();
    const next = mutator(current) || current;
    return this.write(next);
  }
}

module.exports = new AcademyStore();
