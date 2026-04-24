import { Table } from './components/Table';
import { HighAcesGame } from './components/HighAcesGame';
import './styles/menu.css';

enum AppState {
  LANDING,
  PLAYGROUND,
  GAMES,
  SETTINGS,
  HIGH_ACES
}

export class AppManager {
  private container: HTMLElement;
  private currentState: AppState = AppState.LANDING;
  private tableInstance: Table | HighAcesGame | null = null;

  constructor(containerId: string) {
    const el = document.getElementById(containerId);
    if (!el) throw new Error(`Container ${containerId} not found`);
    this.container = el;
    
    this.renderLanding();
  }

  private clearContainer() {
    if (this.tableInstance) {
      this.tableInstance.destroy();
      this.tableInstance = null;
    }
    this.container.innerHTML = '';
  }

  private renderLanding() {
    this.clearContainer();
    this.currentState = AppState.LANDING;

    const menuHtml = `
      <div class="app-menu-container">
        <div class="menu-glass-panel">
          <h1 class="menu-title">THE TABLE</h1>
          <p class="menu-subtitle">A Premium Card Experience</p>
          
          <button class="menu-btn" id="btn-playground">Playground</button>
          <button class="menu-btn" id="btn-games">Games</button>
          <button class="menu-btn" id="btn-settings">Settings</button>
        </div>
      </div>
    `;
    this.container.innerHTML = menuHtml;

    document.getElementById('btn-playground')?.addEventListener('click', () => this.launchPlayground());
    document.getElementById('btn-games')?.addEventListener('click', () => this.renderGamesList());
    document.getElementById('btn-settings')?.addEventListener('click', () => this.renderSettings());
  }

  private renderGamesList() {
    this.clearContainer();
    this.currentState = AppState.GAMES;

    const menuHtml = `
      <div class="app-menu-container">
        <div class="menu-glass-panel" style="min-width: 500px;">
          <h1 class="menu-title">GAMES</h1>
          <p class="menu-subtitle">Select a ruleset to play</p>
          
          <div class="games-list-container">
            <div class="game-card" id="game-high-aces">
              <h3 class="game-title">High Aces (Aces Up)</h3>
              <p class="game-desc">A fast-paced solitaire game. Discard lower cards of the same suit to leave only the four Aces remaining.</p>
            </div>
            
            <div class="game-card" style="opacity: 0.5; cursor: default;">
              <h3 class="game-title">Coming Soon...</h3>
              <p class="game-desc">More games will be added to the collection.</p>
            </div>
          </div>
          
          <button class="back-btn" id="btn-back">← Back to Menu</button>
        </div>
      </div>
    `;
    this.container.innerHTML = menuHtml;

    document.getElementById('btn-back')?.addEventListener('click', () => this.renderLanding());
    document.getElementById('game-high-aces')?.addEventListener('click', () => this.launchHighAces());
  }

  private renderSettings() {
    this.clearContainer();
    this.currentState = AppState.SETTINGS;

    const menuHtml = `
      <div class="app-menu-container">
        <div class="menu-glass-panel">
          <h1 class="menu-title">SETTINGS</h1>
          <p class="menu-subtitle">Configuration options</p>
          
          <p style="color: rgba(255,255,255,0.5); font-style: italic; margin-bottom: 30px;">
            No settings available yet.
          </p>
          
          <button class="back-btn" id="btn-back">← Back to Menu</button>
        </div>
      </div>
    `;
    this.container.innerHTML = menuHtml;

    document.getElementById('btn-back')?.addEventListener('click', () => this.renderLanding());
  }

  private launchPlayground() {
    this.clearContainer();
    this.currentState = AppState.PLAYGROUND;
    this.tableInstance = new Table(this.container.id, () => this.renderLanding());
  }

  private launchHighAces() {
    this.clearContainer();
    this.currentState = AppState.HIGH_ACES;
    this.tableInstance = new HighAcesGame(this.container.id, () => this.renderLanding());
  }
}
