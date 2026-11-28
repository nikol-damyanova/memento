<script lang="ts">
  type Props = {
    activeView: "tasks" | "calendar";
    onSelectView: (view: Props["activeView"]) => void;
    onAddList: () => void;
  };

  let { activeView, onSelectView, onAddList }: Props = $props();
</script>

<!-- APPLICATION HEADER -->
<header class="titlebar">
  <div class="brand">
    <span class="brand-icon">✿</span>
    <span>MEMENTO</span>
    <span class="version">0.1</span>
  </div>

  <div class="window-controls">
    <button aria-label="Minimize">_</button>
    <button aria-label="Maximize">□</button>
    <button aria-label="Close">×</button>
  </div>
</header>

<!-- MAIN NAVIGATION -->
<nav class="navigation">
  <div class="nav-left">
    <button
      class:active={activeView === "tasks"}
      onclick={() => onSelectView("tasks")}
    >
      ☷ &nbsp; Tasks
    </button>

    <button
      class:active={activeView === "calendar"}
      onclick={() => onSelectView("calendar")}
    >
      ▦ &nbsp; Calendar
    </button>
  </div>

  <button class="add-list-button" onclick={onAddList} title="Create a new list">
    ＋
  </button>
</nav>

<style>
  button {
    cursor: pointer;
  }

  .titlebar {
    height: 43px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: white;
    background: linear-gradient(180deg, #5ca9f5, #2875ca 48%, #1759a7);
    border-bottom: 1px solid #174b8d;
    text-shadow: 0 1px 2px #164c8a;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    font-weight: bold;
    letter-spacing: 1.5px;
  }

  .brand-icon {
    font-size: 20px;
    color: #fff3ae;
  }

  .version {
    font-size: 9px;
    opacity: .7;
    letter-spacing: 0;
  }

  .window-controls {
    display: flex;
    gap: 4px;
  }

  .window-controls button {
    width: 23px;
    height: 22px;
    border: 1px solid #ffffff99;
    border-radius: 4px;
    color: white;
    background: linear-gradient(#75b9f4, #276bb5);
    font-weight: bold;
    line-height: 16px;
  }

  .window-controls button:last-child {
    background: linear-gradient(#f68b78, #cf392b);
  }

  .navigation {
    height: 49px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 18px;
    background: linear-gradient(#fff, #e9edf4);
    border-bottom: 1px solid #c8d0dd;
  }

  .nav-left {
    display: flex;
    gap: 7px;
  }

  .navigation button {
    padding: 8px 15px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: #53647b;
  }

  .navigation button.active {
    background: linear-gradient(#fff, #e3edfa);
    border-color: #9eb8d9;
    color: #205da3;
    font-weight: bold;
    box-shadow: inset 0 1px white;
  }

  .navigation .add-list-button {
    width: 30px;
    height: 30px;
    padding: 0;
    border: 1px solid #a2b8d3;
    background: linear-gradient(#fff, #dce8f6);
    font-size: 20px;
    color: #2867a9;
  }
</style>
