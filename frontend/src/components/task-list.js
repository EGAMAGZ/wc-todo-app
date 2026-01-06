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

  render() {
    this.shadowRoot.innerHTML = `
<div>
  <div>Search section</div>
  <div id="task-list-container">
  </div>
</div>
    `;
  }

  async loadTasks() {
    const { success, data: tasks, message } = await this.#service.getAllTasks();
    if (!success) {
      return;
    }

    const listContainer = this.shadowRoot.getElementById("task-list-container");
    console.log(listContainer);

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
