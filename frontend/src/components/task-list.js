import { TaskService } from "../service/task-service.js";

/**
 * @class
 * @extends {HTMLElement}
 */
export class TaskList extends HTMLElement {
  /**
   * @type {TaskService}
   */
  #service = new TaskService();

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    this.loadTasks();
  }

  /**
   *
   * */
  render() {
    this.shadowRoot.innerHTML = `
    <style>
      .container {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
      }
      .header {
        font-weight: 700;
        font-size: 2.5rem;
      }
      #list {
        background-color: #F5F2F2;
        border-radius: 1em;
        padding: 1em;
      }
      .alert-container {
        display: flex;
        justify-content: center;
        align-items: center; 
        height: 100%;
        max-height: 800px;
        & span {
          font-weight: 600;
          color: black;
        }
      }
    </style>
    <div class="container">
      <div>Search section</div>
      <div>Input section</div>
      <div id="list">
      </div>
    </div>
    `;
  }


  /**
   * Load tasks in the UI
   * @async
   * */
  async loadTasks() {
    const { success, data: tasks, message } = await this.#service.getAllTasks();
    if (!success) {
      return;
    }

    const listContainer = this.shadowRoot.getElementById("list");

    if (tasks.length === 0) {
      listContainer.setAttribute("class", "alert-container");
      const text = document.createElement("span");
      text.textContent = "No se han registrado tareas de momento";
      listContainer.appendChild(text);
      return;
    }

    const fragment = document.createDocumentFragment();
    tasks.forEach((task) => {
      const span = document.createElement("span");
      span.textContent = task.title;
      fragment.appendChild(span);
    });

    listContainer.appendChild(fragment);
  }
}

customElements.define("task-list", TaskList);
