import './styles/main.css';
import { AppManager } from './AppManager';

document.addEventListener('DOMContentLoaded', () => {
  try {
    new AppManager('app');
    console.log("App initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize app:", error);
  }
});
