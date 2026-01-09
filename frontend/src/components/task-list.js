import { TaskService } from "../service/task-service.js";
import { BaseElement } from "./base-element.js";
import { NewTaskForm } from "./new-task-form.js";

/**
 * @class
 * @extends {HTMLElement}
 */
export class TaskList extends BaseElement {
  /**
   * @type {TaskService}
   * @property
   * @private
   */
  #service = new TaskService();
  /**
   * @type {NewTaskForm} 
   * @private
   * @property
   */
  #taskForm;

  customStyles = `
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
      border-radius: 0.5rem;
      padding: 1em;
      height: 100%;
      min-height: 200px;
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
        font-size: 1.5rem;
      }
    }
  `
  onInit() {
    this.loadTasks();
    this.#taskForm = this.shadowRoot.querySelector("new-task-form");

    this.#taskForm.addEventListener("task-created", this.handleTaskCreated.bind(this));
  }
  onDestroy(){

    this.#taskForm.removeEventListener("task-created", this.handleTaskCreated.bind(this));
  }

  /**
   * @override
   * @returns {string} HTML
   * */
  render() {
    return `
    <div class="container">
      <div>Search section</div>
      <new-task-form></new-task-form>
      <div id="list">
      </div>
    </div>`;
  }

  /**
   * @param {CustomEvent<Task>} event
   */
  handleTaskCreated(event){
    console.log(event.detail);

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
