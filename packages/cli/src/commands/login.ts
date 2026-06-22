import fs from 'fs';
import path from 'path';
import os from 'os';
import chalk from 'chalk';
import inquirer from 'inquirer';

const CONFIG_DIR = path.join(os.homedir(), '.qa-tester');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

export async function loginCommand() {
  console.log(chalk.blue.bold('\n🚀 QA-Tester CLI - Authentication'));
  console.log(chalk.gray('Get your API Key from the Dashboard: http://localhost:5173/app/settings\n'));
  
  const answers = await inquirer.prompt([
    {
      type: 'password',
      name: 'apiKey',
      message: 'Enter your QA_TESTER_API_KEY:',
      mask: '*',
      validate: (input) => {
        if (!input || input.trim() === '') {
          return 'API Key cannot be empty.';
        }
        return true;
      }
    }
  ]);

  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }

  const config = {
    apiKey: answers.apiKey.trim()
  };

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
  
  console.log(chalk.green.bold('\n✨ Successfully logged in!'));
  console.log(chalk.gray(`Your API Key has been securely saved to ${CONFIG_FILE}`));
  console.log(chalk.gray('You can now run `qa-tester run` without setting environment variables.\n'));
}

export function getApiKey(): string | null {
  // 1. Check environment variable first (for CI/CD)
  if (process.env.QA_TESTER_API_KEY) {
    return process.env.QA_TESTER_API_KEY;
  }

  // 2. Check local config file (for local devs)
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      if (config.apiKey) {
        return config.apiKey;
      }
    } catch (e) {
      // ignore
    }
  }

  return null;
}
