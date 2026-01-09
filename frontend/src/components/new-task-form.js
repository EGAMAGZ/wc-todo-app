import { BaseElement } from "./base-element.js";
/**
 * @class
 * @extends {HTMLElement}
 * */
export class NewTaskForm extends BaseElement{

  /**
   * @type {HTMLFormElement}
   * @property
   * @private
   */
  #form;

  customStyles = `
  form {
    display: flex;
    flex-direction: column;
    column-gap 0.5rem;
  }`

  onInit(){
    this.#form = this.shadowRoot.getElementById("form");
    this.#form.addEventListener("submit", this.handleSubmit.bind(this))
  }

  /**
   * @override
   */
  render(){
     return `
    <form id="form">
    <div>
      <label for="task-title">Titlulo</label>
      <input type="text" id="task-title" name="title" />
      <button>Crear</button>
    </div>
    <textarea name="description"></textarea>

    </form>`;
  }

  onDestroy(){
    this.#form.removeEventListener("submit", this.handleSubmit.bind(this))
  }

  /**
   * @param {SubmitEvent} event
   */
  handleSubmit(event){
    event.preventDefault();
    const formData = new FormData(event.target);
    console.log(Object.fromEntries(formData));

  }
}

customElements.define("new-task-form", NewTaskForm);

