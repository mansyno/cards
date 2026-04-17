import './styles/main.css';
import { Table } from './components/Table';

document.addEventListener('DOMContentLoaded', () => {
  try {
    new Table('app');
    console.log("Card table initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize card table:", error);
  }
});
