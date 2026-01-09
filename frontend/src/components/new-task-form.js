import { TaskService } from "../service/task-service.js";
import { errorMessage } from "../util/error.js";
import { BaseElement } from "./base-element.js";
/**
 * @class
 * @extends {HTMLElement}
 */
export class NewTaskForm extends BaseElement {
  /**
   * @type {HTMLFormElement}
   * @property
   * @private
   */
  #form;

  /**
   * @property
   * @private
   * @type {(HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]}
   */
  #inputs;

  /**
   * @property
   * @private
   * @type {TaskService}
   */
  #service = new TaskService();

  customStyles = `
  :host {
    background-color: #F5F2F2;
    padding: 1rem 0.75rem;
    color: black;
    border-radius: 0.5rem;
  }
  form {
    display: flex;
    flex-direction: column;
    column-gap 0.5rem;
  }
  .form-control {
    display: flex;
    flex-direction: column;
    & label {
      font-weight: 300;
    }
    & input, textarea {
      padding: 0.25rem;
      border-radius: 0.25rem;
      border: none;
    }
    & textarea {
      height: 6rem;
    }
    & input:is(:active, :focus), textarea:is(:focus, :active) {
      border: 2px solid #FEB05D;
    }
    & input.error, textarea.error {
      border: 2px solid red;
    }
    & .error-message {
      color: red;
      font-size: 0.75rem;
      margin-left: 0.5rem;
    }
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    & button {
      outline: none;
      padding: 0.5rem 0.25rem;
      background-color: #FEB05D;
      border-radius: 0.25rem;
      border: none;
    }
    & button:is(:hover, :focus)  {
      transition: background-color 0.2s ease-in;
      background-color: #ffc383ff;
    }
  }
  `;

  onInit() {
    this.#form = this.shadowRoot.getElementById("form");
    this.#form.addEventListener("submit", this.handleSubmit.bind(this));

    this.#inputs = Array.from(
      this.#form.querySelectorAll("select, input, textarea"),
    );

    this.#inputs.forEach((input) => {
      input.addEventListener("blur", this.handleBlur.bind(this));
      input.addEventListener("input", this.handleInput.bind(this));
      input.addEventListener("invalid", this.handleInvalid.bind(this));
    });
  }

  /**
   * @override
   */
  render() {
    return `
    <form id="form" class="form">
      <div class="form-control">
        <label for="task-title">Titlulo</label>
        <input type="text" id="task-title" name="title" required />
        <span class="error-message"></span>
      </div>
      <div class="form-control">
        <label for="task-description">Descripcion</label>
        <textarea id="task-description" name="description"></textarea>
        <span class="error-message"></span>
      </div>
      <button>Crear</button>
    </form>`;
  }

  onDestroy() {
    this.#form.removeEventListener("submit", this.handleSubmit.bind(this));
    this.#inputs.forEach(input => {
      input.removeEventListener("blur", this.handleBlur.bind(this));
      input.removeEventListener("input", this.handleInput.bind(this));
      input.removeEventListener("invalid", this.handleInvalid.bind(this));
    })
  }

  /**
   * @param {InputEvent} event
   */
  handleBlur(event) {
    event.preventDefault();
    const inputElement = event.target;
    const parent = inputElement.parentNode;
    const span = parent.querySelector(".error-message");

    if(inputElement.checkValidity()){
      inputElement.classList.remove("error");
      span.textContent = "";
    }else {
      inputElement.classList.add("error");
      span.textContent = errorMessage(inputElement)
    }
  }

  /**
   * @param {InputEvent} event
   */
  handleInput(event){
    const inputElement = event.target;
    const parent = inputElement.parentNode;
    const span = parent.querySelector(".error-message");

    if(inputElement.checkValidity()){
      inputElement.classList.remove("error");
      span.textContent = "";
    }else {
      inputElement.classList.add("error");
      span.textContent = errorMessage(inputElement)
    }
  }

  /**
   * @param {InputEvent} event
   */
  handleInvalid(event) {
    event.preventDefault();
  }

  /**
   * @param {SubmitEvent} event
   */
  async handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const { title, description } = Object.fromEntries(formData);

    try{
      const task = await this.#service.createTask({
        title, description
      });

      this.dispatchEvent(new CustomEvent("task-createad", {
        detail: {task},
        bubbles: true,
        composed: true
      }));

      form.reset();
    } catch(e){
      console.error(e)
      alert(e.message);
    }
  }
}

customElements.define("new-task-form", NewTaskForm);
