<script lang="ts">
  import {
    tasks as taskStore,
    lists as listStore
  } from "$lib/stores/taskStore";

  type Props = {
    activeList: string;
    onSelectList: (list: string) => void;
    onAddList: () => void;
  };

  let {
    activeList,
    onSelectList,
    onAddList
  }: Props = $props();
</script>

<aside class="sidebar">
  <div class="sidebar-heading">MY COLLECTIONS</div>

  <button
    class="list-item"
    class:selected={activeList === "All tasks"}
    onclick={() => onSelectList("All tasks")}
  >
    <span>✦</span>
    <span>All tasks</span>
    <span class="list-count">{$taskStore.length}</span>
  </button>

  <div class="sidebar-heading lists-heading">MY LISTS</div>

  {#each $listStore as list}
    <button
      class="list-item"
      class:selected={activeList === list}
      onclick={() => onSelectList(list)}
    >
      <span>▤</span>
      <span>{list}</span>
      <span class="list-count">
        {$taskStore.filter(t => t.list === list).length}
      </span>
    </button>
  {/each}

  <button class="new-list" onclick={onAddList}>
    ＋ New list
  </button>

  <div class="sidebar-footer">
    <span>✿</span> Made to be yours.
  </div>
</aside>
<style>
  .sidebar {
    position: relative;
    padding: 23px 13px;
    background: linear-gradient(90deg, #edf1f7, #e7ecf4);
    border-right: 1px solid #cbd4e1;
  }

  .sidebar-heading {
    padding: 0 9px 12px;
    color: #8290a4;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 1.2px;
  }

  .lists-heading {
    margin-top: 30px;
  }

  .list-item {
    width: 100%;
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px;
    margin-bottom: 3px;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: #53647b;
    text-align: left;
  }

  .list-item.selected {
    background: linear-gradient(#fff, #e2edfa);
    border-color: #b4c8df;
    color: #215c9b;
    font-weight: bold;
  }

  .list-count {
    margin-left: auto;
    font-size: 11px;
    color: #8795a7;
  }

  .new-list {
    margin: 12px 8px;
    padding: 5px;
    border: 0;
    background: transparent;
    color: #3976b5;
    font-size: 12px;
  }

  .sidebar-footer {
    position: absolute;
    bottom: 20px;
    left: 22px;
    color: #97a3b4;
    font-size: 11px;
  }

  .sidebar-footer span {
    color: #d49aa8;
  }
</style>